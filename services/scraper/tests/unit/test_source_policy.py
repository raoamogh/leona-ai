import pytest

from app.security.source_policy import (
    SourceAccessError,
    SourceAccessStatus,
    SourcePolicy,
    enforce_source_policy,
)


def test_permitted_source():
    policy = SourcePolicy(
        status=SourceAccessStatus.PERMITTED,
        business_contact_collection=True,
        automated_access=True,
    )

    enforce_source_policy(policy)


@pytest.mark.parametrize(
    "status",
    [
        SourceAccessStatus.PENDING,
        SourceAccessStatus.RESTRICTED,
        SourceAccessStatus.REVOKED,
    ],
)
def test_restricted_source(status):
    policy = SourcePolicy(
        status=status,
        business_contact_collection=True,
        automated_access=True,
    )

    with pytest.raises(SourceAccessError):
        enforce_source_policy(policy)


def test_automated_access_disabled():
    policy = SourcePolicy(
        status=SourceAccessStatus.PERMITTED,
        business_contact_collection=True,
        automated_access=False,
    )

    with pytest.raises(SourceAccessError):
        enforce_source_policy(policy)


def test_contact_collection_disabled():
    policy = SourcePolicy(
        status=SourceAccessStatus.PERMITTED,
        business_contact_collection=False,
        automated_access=True,
    )

    with pytest.raises(SourceAccessError):
        enforce_source_policy(policy)
