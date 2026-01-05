import api from './api';

const DEFAULT_ACCESS_ENDPOINT = '/admin/default-access';
const BRANCH_LIST_ENDPOINT = '/admin/setting/branch';
const BRANCH_DETAIL_ENDPOINT = '/admin/setting/branch/show';

const normalizeBranchesResponse = (payload) => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.branches)) return payload.branches;
  return [];
};

export const branchService = {
  async getDefaultAccess() {
    const response = await api.get(DEFAULT_ACCESS_ENDPOINT);
    return response.data;
  },

  async setDefaultAccess(branchId) {
    const response = await api.post(DEFAULT_ACCESS_ENDPOINT, { branch_id: branchId });
    return response.data;
  },

  async listBranches() {
    const response = await api.get(BRANCH_LIST_ENDPOINT, { params: { paginate: 0 } });
    return normalizeBranchesResponse(response.data);
  },

  async getBranchDetail(branchId) {
    const response = await api.get(`${BRANCH_DETAIL_ENDPOINT}/${branchId}`);
    return response.data;
  },
};
