"""Build the current public handbook using the checked-in renderer."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent / 'study'))
from static_pages import compile_static


def transform(root, code, asset_dir=None):
    compile_static(root, 'cs' + code)


if __name__ == '__main__':
    transform(Path(__file__).resolve().parents[1], '5494')
