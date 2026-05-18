"""
Script de mantenimiento. Úsalo SOLO en desarrollo.

USO:
    python reset_db.py        # Borra todas las tablas y las recrea
    python reset_db.py check  # Solo verifica conexión y dependencias
"""
import sys


def check_environment():
    """Verifica que todo lo necesario esté disponible."""
    print("🔍 Verificando entorno...\n")

    # Conexión a BD
    try:
        from database import engine
        with engine.connect() as conn:
            conn.execute(__import__('sqlalchemy').text("SELECT 1"))
        print("  ✅ Conexión a PostgreSQL: OK")
    except Exception as e:
        print(f"  ❌ Conexión a PostgreSQL: {e}")
        return False

    # librosa
    try:
        import librosa
        print(f"  ✅ librosa instalado (v{librosa.__version__})")
    except ImportError:
        print("  ❌ librosa NO instalado — análisis de audio no funcionará")

    # soundfile
    try:
        import soundfile
        print(f"  ✅ soundfile instalado")
    except ImportError:
        print("  ⚠ soundfile NO instalado — recomendado para WAV")

    # ffmpeg
    import shutil
    if shutil.which("ffmpeg"):
        print("  ✅ ffmpeg disponible en PATH")
    else:
        print("  ⚠ ffmpeg NO encontrado en PATH")
        print("     Sin ffmpeg: el sistema intentará leer webm con audioread.")
        print("     Para mejor soporte: instalar ffmpeg desde https://ffmpeg.org/download.html")

    return True


def reset_db():
    """Borra todas las tablas y las recrea desde los modelos."""
    print("🗑️  Eliminando tablas existentes...")
    from database import engine, Base
    import models  # noqa: registra todos los modelos

    Base.metadata.drop_all(bind=engine)
    print("   ✅ Tablas eliminadas")

    print("🏗️  Creando tablas nuevas desde los modelos...")
    Base.metadata.create_all(bind=engine)
    print("   ✅ Tablas recreadas")
    print("\n👉 Siguiente paso: python seed.py")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "check":
        check_environment()
    else:
        if not check_environment():
            print("\n❌ Hay problemas con el entorno. Corrige antes de reiniciar.")
            sys.exit(1)
        print("\n" + "=" * 50)
        confirm = input("¿Confirmas que quieres BORRAR todos los datos? (escribir 'si'): ")
        if confirm.lower().strip() == "si":
            reset_db()
        else:
            print("Cancelado.")