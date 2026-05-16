import React from 'react';
import { FiInfo } from 'react-icons/fi';
import { useProfileStore } from '@/store';

const CaregiverBanner = () => {
  const { ownedProfiles, sharedInProfiles, activeProfileId, activeRole } =
    useProfileStore();

  const allProfiles = [...ownedProfiles, ...sharedInProfiles];
  const active = allProfiles.find((p) => p._id === activeProfileId);

  if (!active) return null;

  const isOwnedByMe = ownedProfiles.some((p) => p._id === activeProfileId);
  const isSelf = isOwnedByMe && active.relationship === 'self';

  if (isSelf) return null;

  const label = isOwnedByMe
    ? `Viewing ${active.name}'s profile`
    : `Viewing ${active.name}'s profile (${
        activeRole === 'view-only' ? 'view-only' : 'caregiver'
      })`;

  const tone = isOwnedByMe
    ? 'bg-primary-50 border-primary-200 text-primary-800'
    : activeRole === 'view-only'
    ? 'bg-warning-50 border-warning-200 text-warning-800'
    : 'bg-success-50 border-success-200 text-success-800';

  return (
    <div className={`border ${tone} rounded-lg px-4 py-2 mb-6 flex items-center gap-2 text-sm`}>
      <FiInfo className="w-4 h-4 shrink-0" />
      <span>{label}</span>
    </div>
  );
};

export default CaregiverBanner;
