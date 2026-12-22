from app.connectors.base import (
    BaseConnector,
    SourceDocument,
    SourceUnavailable,
)
from app.connectors.transport import retrieve_document
from app.core.config import get_settings
from app.security.robots import enforce_robots_policy
from app.security.source_policy import (
    SourcePolicy,
    enforce_source_policy,
)


class WebsiteConnector(BaseConnector):
    def __init__(self, policy: SourcePolicy):
        self.policy = policy

    async def fetch(self, url: str) -> SourceDocument:
        enforce_source_policy(self.policy)

        await enforce_robots_policy(url)

        document = await retrieve_document(url)

        if document.content_type != "text/html":
            raise SourceUnavailable("Expected an HTML document")

        if len(document.content) > get_settings().max_html_characters:
            raise SourceUnavailable("HTML exceeds processing limit")

        return SourceDocument(
            url=url,
            content=document.content,
            content_type=document.content_type,
        )
