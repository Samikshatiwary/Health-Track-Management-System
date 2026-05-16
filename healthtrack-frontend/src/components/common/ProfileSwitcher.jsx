import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiChevronDown, FiUsers, FiPlus } from 'react-icons/fi';
import { useProfileStore, useHealthStore } from '@/store';

const RELATIONSHIP_LABEL = {
  self: 'You',
  child: 'Child',
  parent: 'Parent',
  spouse: 'Spouse',
  sibling: 'Sibling',
  other: 'Other',
};

const ProfileSwitcher = () => {
  const ref = useRef(null);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const {
    ownedProfiles,
    sharedInProfiles,
    activeProfileId,
    setActiveProfile,
  } = useProfileStore();
  const { clearAllData } = useHealthStore();

  const allProfiles = [...ownedProfiles, ...sharedInProfiles];
  const active = allProfiles.find((p) => p._id === activeProfileId);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const handleSwitch = (id) => {
    if (id === activeProfileId) {
      setOpen(false);
      return;
    }
    setActiveProfile(id);
    clearAllData();
    setOpen(false);
    navigate('/dashboard');
  };

  if (!ownedProfiles.length && !sharedInProfiles.length) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-sm"
      >
        <FiUsers className="w-4 h-4 text-gray-500" />
        <span className="font-medium text-gray-900 max-w-[120px] truncate">
          {active?.name || 'Choose profile'}
        </span>
        <FiChevronDown className="w-4 h-4 text-gray-400" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
          {ownedProfiles.length > 0 && (
            <div>
              <p className="px-4 pt-1 pb-2 text-xs uppercase tracking-wide text-gray-500">
                Your profiles
              </p>
              {ownedProfiles.map((p) => (
                <ProfileRow
                  key={p._id}
                  profile={p}
                  isActive={p._id === activeProfileId}
                  onSelect={handleSwitch}
                  badge={p.isPrimary ? 'Primary' : RELATIONSHIP_LABEL[p.relationship]}
                />
              ))}
            </div>
          )}

          {sharedInProfiles.length > 0 && (
            <div>
              <hr className="my-2 border-gray-100" />
              <p className="px-4 pt-1 pb-2 text-xs uppercase tracking-wide text-gray-500">
                Shared with you
              </p>
              {sharedInProfiles.map((p) => (
                <ProfileRow
                  key={p._id}
                  profile={p}
                  isActive={p._id === activeProfileId}
                  onSelect={handleSwitch}
                  badge={p._caregiverRole === 'view-only' ? 'View only' : 'Caregiver'}
                />
              ))}
            </div>
          )}

          <hr className="my-2 border-gray-100" />
          <Link
            to="/family"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-2 text-sm text-primary-600 hover:bg-gray-50"
          >
            <FiPlus className="w-4 h-4" />
            <span>Manage family profiles</span>
          </Link>
        </div>
      )}
    </div>
  );
};

const ProfileRow = ({ profile, isActive, onSelect, badge }) => (
  <button
    onClick={() => onSelect(profile._id)}
    className={`w-full flex items-center justify-between gap-3 px-4 py-2 text-sm transition-colors ${
      isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-50'
    }`}
  >
    <span className="font-medium truncate">{profile.name}</span>
    {badge && (
      <span className="text-xs text-gray-500 shrink-0">{badge}</span>
    )}
  </button>
);

export default ProfileSwitcher;
