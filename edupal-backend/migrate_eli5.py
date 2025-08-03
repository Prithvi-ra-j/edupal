import sqlite3

conn = sqlite3.connect("edupal.db")
cur = conn.cursor()
try:
    cur.execute("ALTER TABLE users ADD COLUMN eli5_mode BOOLEAN DEFAULT FALSE;")
    print("eli5_mode column added.")
except sqlite3.OperationalError as e:
    if "duplicate column name" in str(e):
        print("eli5_mode column already exists.")
    else:
        print("Error:", e)
conn.commit()
conn.close()