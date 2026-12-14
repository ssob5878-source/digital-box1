"""Server-side private PostgreSQL storage. Never import into a public client."""
import hashlib, hmac, re, zipfile, io
from postgres_catalog import ROOT, connect, load_catalog

def import_packages(root=ROOT / "digital-products"):
    """Verify every archive before a single atomic, insert-only import."""
    prepared=[]
    for p in load_catalog():
        slug=p["slug"]
        folder=root/slug
        archive=(folder/"product.zip").read_bytes()
        if not 0 < len(archive) <= 10485760:
            raise ValueError("Archive size outside allowed bounds")
        expected=(folder/"checksum.txt").read_text().split()[0]
        digest=hashlib.sha256(archive).hexdigest()
        if not hmac.compare_digest(expected,digest):
            raise ValueError("Archive hash mismatch: "+slug)
        with zipfile.ZipFile(io.BytesIO(archive)) as z:
            if z.testzip() is not None:
                raise ValueError("Corrupt archive: "+slug)
        prepared.append((slug,digest,archive))
    with connect() as conn:
        for slug,digest,archive in prepared:
            conn.execute("""INSERT INTO digital_box.private_packages(slug,sha256,payload)
                            VALUES (%s,%s,%s) ON CONFLICT(slug) DO NOTHING""",(slug,digest,archive))
            existing=conn.execute("SELECT sha256,payload FROM digital_box.private_packages WHERE slug=%s",(slug,)).fetchone()
            if existing is None or not hmac.compare_digest(existing[0],digest) or hashlib.sha256(existing[1]).hexdigest()!=digest:
                raise ValueError("Stored package differs; explicit version migration required: "+slug)
    return len(prepared)

def consume_download(auth_subject, token):
    """Only call with an independently authenticated, server-verified subject.
    None means unavailable. Locks serialize redemption and order revocation.
    This does not create grants or approve payments.
    """
    if not isinstance(auth_subject,str) or not auth_subject or not isinstance(token,str) or not re.fullmatch(r"[A-Za-z0-9_-]{32,128}",token):
        return None
    digest=hashlib.sha256(token.encode()).hexdigest()
    with connect() as conn:
        row=conn.execute("""SELECT g.slug,g.order_id,p.sha256,p.payload
          FROM digital_box.download_grants g
          JOIN digital_box.orders o ON o.id=g.order_id
          JOIN digital_box.customers c ON c.id=o.customer_id
          JOIN digital_box.private_packages p ON p.slug=g.slug
          WHERE g.token_hash=%s AND c.auth_subject=%s AND o.status='paid'
            AND g.remaining>0 AND g.expires_at>clock_timestamp()
          FOR UPDATE OF o,g""",(digest,auth_subject)).fetchone()
        if row is None:
            return None
        slug,order_id,expected,payload=row
        payload=bytes(payload)
        if not hmac.compare_digest(hashlib.sha256(payload).hexdigest(),expected):
            raise RuntimeError("Stored archive integrity failure")
        changed=conn.execute("""UPDATE digital_box.download_grants SET remaining=remaining-1
            WHERE token_hash=%s AND remaining>0 AND expires_at>clock_timestamp()""",(digest,)).rowcount
        if changed!=1:
            return None
        conn.execute("""INSERT INTO digital_box.audit_events(actor,action,subject)
          VALUES (%s,'protected-download',%s)""",(auth_subject,str(order_id)))
        return slug,payload
