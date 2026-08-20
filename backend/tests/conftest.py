import sys
import os

# Add backend directory to sys.path
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

# Add ml directory to sys.path
ml_dir = os.path.abspath(os.path.join(backend_dir, "..", "ml"))
if ml_dir not in sys.path:
    sys.path.insert(0, ml_dir)
