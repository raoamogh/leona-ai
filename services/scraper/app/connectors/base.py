from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass(frozen=True)
class SourceDocument:
    url: str
    content: str
    content_type: str


class ConnectorError(Exception):
    pass


class SourceNotAuthorized(ConnectorError):
    pass


class SourceUnavailable(ConnectorError):
    pass


class BaseConnector(ABC):
    @abstractmethod
    async def fetch(
        self,
        url: str,
    ) -> SourceDocument:
        raise NotImplementedError
