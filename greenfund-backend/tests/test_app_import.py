import importlib
import sys
import os
from fastapi import FastAPI

# ensure project root is on sys.path
project_root = os.path.dirname(os.path.dirname(__file__))
if project_root not in sys.path:
    sys.path.insert(0, project_root)


def test_import_app():
    m = importlib.import_module('app.main')
    assert hasattr(m, 'app')
    assert isinstance(m.app, FastAPI)
