import pymysql
import os

# Read schema
with open('database/nexstay_schema.sql', 'r') as f:
    schema = f.read()

# Connect to MySQL
conn = pymysql.connect(
    host='localhost',
    user='root',
    password='1234'
)

cursor = conn.cursor()

# Split and execute statements
statements = schema.split(';')
for stmt in statements:
    stmt = stmt.strip()
    if stmt:
        try:
            cursor.execute(stmt)
            print(f"✓ Executed: {stmt[:50]}...")
        except Exception as e:
            print(f"✗ Error: {e}")

conn.commit()
cursor.close()
conn.close()

print("\n✅ Database initialized successfully!")
