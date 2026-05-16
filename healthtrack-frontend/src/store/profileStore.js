import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import toast from 'react-hot-toast';
import {
  listProfiles as apiListProfiles,
  createProfile as apiCreateProfile,
  updateProfile as apiUpdateProfile,
  deleteProfile as apiDeleteProfile,
  inviteCaregiver as apiInviteCaregiver,
  listProfileInvites as apiListProfileInvites,
  listMyPendingInvites as apiListMyPendingInvites,
  acceptInvite as apiAcceptInvite,
  revokeInvite as apiRevokeInvite,
  removeCaregiver as apiRemoveCaregiver,
} from '@/api/profile.api';

const useProfileStore = create(
  persist(
    (set, get) => ({
      ownedProfiles: [],
      sharedInProfiles: [],
      activeProfileId: null,
      activeRole: 'owner',
      pendingInvites: [],
      isLoading: false,
      error: null,

      setActiveProfile: (id) => {
        if (!id) {
          localStorage.removeItem('activeProfileId');
          set({ activeProfileId: null, activeRole: 'owner' });
          return;
        }
        const { ownedProfiles, sharedInProfiles } = get();
        const isOwned = ownedProfiles.some((p) => p._id === id);
        const role = isOwned
          ? 'owner'
          : sharedInProfiles.find((p) => p._id === id)?._caregiverRole ||
            'caregiver';
        localStorage.setItem('activeProfileId', id);
        set({ activeProfileId: id, activeRole: role });
      },

      fetchProfiles: async ({ preserveActive = true } = {}) => {
        set({ isLoading: true, error: null });
        try {
          const response = await apiListProfiles();
          const owned = response.data.owned || [];
          const sharedIn = (response.data.sharedIn || []).map((p) => ({
            ...p,
            _caregiverRole:
              p.sharedWith?.find(
                (s) =>
                  s.user?._id ===
                  JSON.parse(localStorage.getItem('auth-storage') || '{}')
                    ?.state?.user?._id
              )?.role || 'caregiver',
          }));

          const current = get().activeProfileId;
          const stillVisible =
            preserveActive &&
            current &&
            (owned.some((p) => p._id === current) ||
              sharedIn.some((p) => p._id === current));

          let nextActive = stillVisible ? current : null;
          if (!nextActive) {
            const primary = owned.find((p) => p.isPrimary) || owned[0];
            nextActive = primary?._id || sharedIn[0]?._id || null;
          }

          if (nextActive) {
            localStorage.setItem('activeProfileId', nextActive);
          } else {
            localStorage.removeItem('activeProfileId');
          }

          const isOwned = owned.some((p) => p._id === nextActive);
          const role = isOwned
            ? 'owner'
            : sharedIn.find((p) => p._id === nextActive)?._caregiverRole ||
              'owner';

          set({
            ownedProfiles: owned,
            sharedInProfiles: sharedIn,
            activeProfileId: nextActive,
            activeRole: role,
            isLoading: false,
          });
          return response;
        } catch (error) {
          set({
            isLoading: false,
            error: error.response?.data?.message || 'Failed to load profiles',
          });
          throw error;
        }
      },

      createProfile: async (data) => {
        try {
          const response = await apiCreateProfile(data);
          set((state) => ({
            ownedProfiles: [...state.ownedProfiles, response.data],
          }));
          toast.success('Profile created');
          return response;
        } catch (error) {
          throw error;
        }
      },

      updateProfile: async (id, data) => {
        try {
          const response = await apiUpdateProfile(id, data);
          set((state) => ({
            ownedProfiles: state.ownedProfiles.map((p) =>
              p._id === id ? response.data : p
            ),
          }));
          toast.success('Profile updated');
          return response;
        } catch (error) {
          throw error;
        }
      },

      deleteProfile: async (id) => {
        try {
          await apiDeleteProfile(id);
          set((state) => {
            const ownedProfiles = state.ownedProfiles.filter(
              (p) => p._id !== id
            );
            let activeProfileId = state.activeProfileId;
            if (state.activeProfileId === id) {
              const fallback =
                ownedProfiles.find((p) => p.isPrimary) || ownedProfiles[0];
              activeProfileId = fallback?._id || null;
              if (activeProfileId) {
                localStorage.setItem('activeProfileId', activeProfileId);
              } else {
                localStorage.removeItem('activeProfileId');
              }
            }
            return { ownedProfiles, activeProfileId };
          });
          toast.success('Profile deleted');
        } catch (error) {
          throw error;
        }
      },

      inviteCaregiver: async (profileId, payload) => {
        try {
          const response = await apiInviteCaregiver(profileId, payload);
          toast.success(`Invite sent to ${payload.email}`);
          return response;
        } catch (error) {
          throw error;
        }
      },

      listProfileInvites: async (profileId) => {
        const response = await apiListProfileInvites(profileId);
        return response;
      },

      fetchPendingInvites: async () => {
        try {
          const response = await apiListMyPendingInvites();
          set({ pendingInvites: response.data });
          return response;
        } catch (error) {
          // 401 handled by axios interceptor
        }
      },

      acceptInvite: async (token) => {
        try {
          const response = await apiAcceptInvite(token);
          toast.success(
            `You can now manage ${response.data.profile.name}'s profile`
          );
          await get().fetchProfiles({ preserveActive: false });
          await get().fetchPendingInvites();
          return response;
        } catch (error) {
          throw error;
        }
      },

      revokeInvite: async (inviteId) => {
        try {
          await apiRevokeInvite(inviteId);
          toast.success('Invite revoked');
        } catch (error) {
          throw error;
        }
      },

      removeCaregiver: async (profileId, userId) => {
        try {
          const response = await apiRemoveCaregiver(profileId, userId);
          set((state) => ({
            ownedProfiles: state.ownedProfiles.map((p) =>
              p._id === profileId ? response.data : p
            ),
          }));
          toast.success('Caregiver removed');
          return response;
        } catch (error) {
          throw error;
        }
      },

      clearProfiles: () => {
        localStorage.removeItem('activeProfileId');
        set({
          ownedProfiles: [],
          sharedInProfiles: [],
          activeProfileId: null,
          activeRole: 'owner',
          pendingInvites: [],
          error: null,
        });
      },
    }),
    {
      name: 'profile-storage',
      partialize: (state) => ({ activeProfileId: state.activeProfileId }),
    }
  )
);

export default useProfileStore;
