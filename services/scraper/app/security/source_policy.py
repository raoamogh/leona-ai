from dataclasses import dataclass
from enum import StrEnum


class SourceAccessStatus(StrEnum):
    PENDING = "pending"
    PERMITTED = "permitted"
    RESTRICTED = "restricted"
    REVOKED = "revoked"


class SourceAccessError(Exception):
    pass


@dataclass(frozen=True)
class SourcePolicy:
    status: SourceAccessStatus
    business_contact_collection: bool = False
    automated_access: bool = False


def enforce_source_policy(policy: SourcePolicy) -> None:
    if policy.status != SourceAccessStatus.PERMITTED:
        raise SourceAccessError("Source access is not permitted")

    if not policy.automated_access:
        raise SourceAccessError("Automated access is not permitted")

    if not policy.business_contact_collection:
        raise SourceAccessError("Business contact collection is not permitted")
