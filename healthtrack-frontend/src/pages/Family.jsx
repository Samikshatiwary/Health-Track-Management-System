import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiUserPlus,
  FiX,
  FiCheck,
  FiClock,
} from 'react-icons/fi';
import { useProfileStore, useHealthStore } from '@/store';
import Modal from '@/components/common/Modal';
import { listProfileInvites } from '@/api/profile.api';

const RELATIONSHIPS = ['self', 'child', 'parent', 'spouse', 'sibling', 'other'];

const emptyForm = {
  name: '',
  relationship: 'child',
  dateOfBirth: '',
  gender: '',
  bloodGroup: '',
  lifeStage: 'normal',
};

const Family = () => {
  const navigate = useNavigate();
  const {
    ownedProfiles,
    sharedInProfiles,
    pendingInvites,
    fetchProfiles,
    fetchPendingInvites,
    createProfile,
    updateProfile,
    deleteProfile,
    inviteCaregiver,
    acceptInvite,
    revokeInvite,
    removeCaregiver,
    setActiveProfile,
  } = useProfileStore();
  const { clearAllData } = useHealthStore();

  const [editing, setEditing] = useState(null); // null | 'new' | profile object
  const [form, setForm] = useState(emptyForm);
  const [inviteFor, setInviteFor] = useState(null); // profile object
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('caregiver');
  const [profileInvites, setProfileInvites] = useState({}); // { profileId: invites[] }

  useEffect(() => {
    fetchProfiles();
    fetchPendingInvites();
  }, []);

  useEffect(() => {
    // load pending invites for each owned profile (used in mgmt rows)
    Promise.all(
      ownedProfiles.map((p) =>
        listProfileInvites(p._id).then((res) => [p._id, res.data])
      )
    ).then((entries) => {
      setProfileInvites(Object.fromEntries(entries));
    });
  }, [ownedProfiles.length]);

  const openCreate = () => {
    setEditing('new');
    setForm(emptyForm);
  };
  const openEdit = (profile) => {
    setEditing(profile);
    setForm({
      name: profile.name || '',
      relationship: profile.relationship || 'other',
      dateOfBirth: profile.dateOfBirth?.slice(0, 10) || '',
      gender: profile.gender || '',
      bloodGroup: profile.bloodGroup || '',
      lifeStage: profile.lifeStage || 'normal',
    });
  };
  const closeForm = () => setEditing(null);

  const submitForm = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      dateOfBirth: form.dateOfBirth || undefined,
      gender: form.gender || undefined,
      bloodGroup: form.bloodGroup || undefined,
    };
    if (editing === 'new') {
      await createProfile(payload);
    } else {
      await updateProfile(editing._id, payload);
    }
    closeForm();
  };

  const handleDelete = async (profile) => {
    if (!window.confirm(`Delete ${profile.name}'s profile? All linked data will be orphaned.`))
      return;
    await deleteProfile(profile._id);
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteFor || !inviteEmail) return;
    await inviteCaregiver(inviteFor._id, {
      email: inviteEmail,
      role: inviteRole,
    });
    const refreshed = await listProfileInvites(inviteFor._id);
    setProfileInvites((prev) => ({
      ...prev,
      [inviteFor._id]: refreshed.data,
    }));
    setInviteFor(null);
    setInviteEmail('');
    setInviteRole('caregiver');
  };

  const handleAcceptInvite = async (token) => {
    await acceptInvite(token);
  };

  const handleRevoke = async (profileId, inviteId) => {
    await revokeInvite(inviteId);
    setProfileInvites((prev) => ({
      ...prev,
      [profileId]: prev[profileId]?.filter((i) => i._id !== inviteId) || [],
    }));
  };

  const handleRemoveCaregiver = async (profileId, userId) => {
    if (!window.confirm('Remove this caregiver?')) return;
    await removeCaregiver(profileId, userId);
  };

  const handleViewProfile = (profileId) => {
    setActiveProfile(profileId);
    clearAllData();
    navigate('/dashboard');
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-heading font-bold text-gray-900">
            Family profiles
          </h1>
          <p className="text-gray-600 text-sm mt-1">
            Manage health for the people you care about. Caregivers can log
            metrics and meds on behalf of the patient.
          </p>
        </div>
        <button onClick={openCreate} className="btn btn-primary flex items-center gap-2">
          <FiPlus /> Add profile
        </button>
      </div>

      {pendingInvites.length > 0 && (
        <section className="card mb-6 border border-warning-200 bg-warning-50">
          <h2 className="font-medium text-warning-900 mb-3 flex items-center gap-2">
            <FiClock /> Invites for you ({pendingInvites.length})
          </h2>
          <div className="space-y-2">
            {pendingInvites.map((invite) => (
              <div
                key={invite._id}
                className="flex items-center justify-between bg-white rounded-md px-3 py-2 border border-warning-200"
              >
                <div className="text-sm">
                  <span className="font-medium">{invite.invitedBy?.name}</span>
                  {' invited you to be a '}
                  <span className="font-medium">{invite.role}</span>
                  {' for '}
                  <span className="font-medium">{invite.profile?.name}</span>
                </div>
                <button
                  onClick={() => handleAcceptInvite(invite.token)}
                  className="btn btn-primary btn-sm flex items-center gap-1"
                >
                  <FiCheck /> Accept
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mb-8">
        <h2 className="text-lg font-heading font-semibold mb-3">
          Your profiles
        </h2>
        {ownedProfiles.length === 0 ? (
          <p className="text-gray-500 text-sm">No profiles yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ownedProfiles.map((profile) => (
              <div key={profile._id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">
                        {profile.name}
                      </h3>
                      {profile.isPrimary && (
                        <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full">
                          Primary
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 capitalize mt-1">
                      {profile.relationship}
                      {profile.bloodGroup ? ` · ${profile.bloodGroup}` : ''}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEdit(profile)}
                      className="p-1.5 text-gray-500 hover:text-primary-600"
                      title="Edit"
                    >
                      <FiEdit2 />
                    </button>
                    {!profile.isPrimary && (
                      <button
                        onClick={() => handleDelete(profile)}
                        className="p-1.5 text-gray-500 hover:text-danger-600"
                        title="Delete"
                      >
                        <FiTrash2 />
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2 mb-3">
                  <p className="text-xs uppercase tracking-wide text-gray-500">
                    Caregivers
                  </p>
                  {(profile.sharedWith?.length || 0) === 0 ? (
                    <p className="text-sm text-gray-400">None yet</p>
                  ) : (
                    profile.sharedWith.map((share) => (
                      <div
                        key={share.user?._id}
                        className="flex items-center justify-between text-sm"
                      >
                        <div>
                          <span className="font-medium">{share.user?.name}</span>
                          <span className="text-gray-400 text-xs ml-2">
                            {share.role}
                          </span>
                        </div>
                        <button
                          onClick={() =>
                            handleRemoveCaregiver(profile._id, share.user._id)
                          }
                          className="text-danger-600 hover:text-danger-700"
                          title="Remove"
                        >
                          <FiX />
                        </button>
                      </div>
                    ))
                  )}

                  {(profileInvites[profile._id] || []).length > 0 && (
                    <>
                      <p className="text-xs uppercase tracking-wide text-gray-500 pt-2">
                        Pending invites
                      </p>
                      {profileInvites[profile._id].map((invite) => (
                        <div
                          key={invite._id}
                          className="flex items-center justify-between text-sm text-gray-600"
                        >
                          <span>{invite.invitedEmail}</span>
                          <button
                            onClick={() => handleRevoke(profile._id, invite._id)}
                            className="text-danger-600 hover:text-danger-700"
                            title="Revoke"
                          >
                            <FiX />
                          </button>
                        </div>
                      ))}
                    </>
                  )}
                </div>

                <div className="flex gap-2 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => handleViewProfile(profile._id)}
                    className="btn btn-outline btn-sm flex-1"
                  >
                    Switch to
                  </button>
                  <button
                    onClick={() => setInviteFor(profile)}
                    className="btn btn-primary btn-sm flex items-center gap-1 flex-1 justify-center"
                  >
                    <FiUserPlus /> Invite caregiver
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {sharedInProfiles.length > 0 && (
        <section>
          <h2 className="text-lg font-heading font-semibold mb-3">
            Shared with you
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sharedInProfiles.map((profile) => (
              <div key={profile._id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {profile.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Owned by {profile.account?.name}
                      {' · '}
                      {profile._caregiverRole === 'view-only'
                        ? 'View only'
                        : 'Caregiver'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleViewProfile(profile._id)}
                  className="btn btn-outline btn-sm w-full"
                >
                  Switch to {profile.name}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <Modal
        isOpen={!!editing}
        onClose={closeForm}
        title={editing === 'new' ? 'Add profile' : 'Edit profile'}
      >
        <form onSubmit={submitForm} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              required
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Relationship
              </label>
              <select
                className="input"
                value={form.relationship}
                onChange={(e) => setForm({ ...form, relationship: e.target.value })}
              >
                {RELATIONSHIPS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                DOB
              </label>
              <input
                type="date"
                className="input"
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Gender
              </label>
              <select
                className="input"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option value="">—</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Blood group
              </label>
              <select
                className="input"
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
              >
                <option value="">—</option>
                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Life stage
            </label>
            <select
              className="input"
              value={form.lifeStage}
              onChange={(e) => setForm({ ...form, lifeStage: e.target.value })}
            >
              <option value="normal">Normal</option>
              <option value="pregnant">Pregnant</option>
              <option value="breastfeeding">Breastfeeding</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Drives pregnancy / breastfeeding precautions and contraindicated-medicine warnings.
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeForm} className="btn btn-outline">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editing === 'new' ? 'Create' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!inviteFor}
        onClose={() => setInviteFor(null)}
        title={inviteFor ? `Invite caregiver for ${inviteFor.name}` : ''}
      >
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Caregiver's email
            </label>
            <input
              type="email"
              required
              className="input"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="caregiver@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role
            </label>
            <select
              className="input"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
            >
              <option value="caregiver">Caregiver — can log meds & metrics</option>
              <option value="view-only">View only — read access</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setInviteFor(null)}
              className="btn btn-outline"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Send invite
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Family;
