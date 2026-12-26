"""The GitHub Actions digest languages must be reachable from the Pages site."""

import json
from pathlib import Path

import pytest

from src.models import Config

ROOT = Path(__file__).resolve().parents[1]
ACTIONS_CONFIG = json.loads((ROOT / "data/config.github.json").read_text(encoding="utf-8"))
LANGUAGES = ACTIONS_CONFIG["ai"]["languages"]


def test_actions_config_is_valid_and_publishes_korean():
    assert Config.model_validate(ACTIONS_CONFIG).ai.languages == ["ko"]


def test_actions_webhook_does_not_filter_out_every_digest():
    webhook_languages = ACTIONS_CONFIG["webhook"]["languages"]

    assert webhook_languages is None or set(webhook_languages) & set(LANGUAGES)


@pytest.mark.parametrize("language", sorted({*LANGUAGES, "ko", "en", "zh"}))
def test_home_page_lists_posts_and_feed_for_each_language(language):
    home = (ROOT / "docs/index.md").read_text(encoding="utf-8")
    head = (ROOT / "docs/_includes/head-custom.html").read_text(encoding="utf-8")
    feed = ROOT / f"docs/feed-{language}.xml"

    assert f'<div id="lang-{language}" class="lang-section"' in home
    assert f'site.posts | where: "lang", "{language}"' in home
    assert f"/feed-{language}.xml" in head
    assert feed.is_file()
    assert f'site.posts | where: "lang", "{language}"' in feed.read_text(encoding="utf-8")
