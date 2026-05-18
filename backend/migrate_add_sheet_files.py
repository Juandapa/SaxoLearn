"""
Migración manual: añade las columnas nuevas a la tabla `sheets`
sin borrar los datos existentes.

USO (desde la carpeta backend, con el venv activado):
    python migrate_add_sheet_files.py

Es idempotente: si las columnas ya existen, no hace nada.
"""
from sqlalchemy import text
from database import engine


COLUMNS = [
    ("file_path", "VARCHAR(500)"),
    ("file_type", "VARCHAR(20)"),
    ("file_original_name", "VARCHAR(255)"),
]


def column_exists(conn, table: str, column: str) -> bool:
    q = text("""
        SELECT 1 FROM information_schema.columns
        WHERE table_name = :t AND column_name = :c
    """)
    return conn.execute(q, {"t": table, "c": column}).first() is not None


def run():
    print("🔧 Migrando tabla `sheets`...")
    with engine.begin() as conn:
        for name, sqltype in COLUMNS:
            if column_exists(conn, "sheets", name):
                print(f"   • Columna {name} ya existe, se omite.")
            else:
                conn.execute(text(f"ALTER TABLE sheets ADD COLUMN {name} {sqltype}"))
                print(f"   ✅ Columna {name} agregada.")
    print("\n👍 Migración completada.")


if __name__ == "__main__":
    run()
