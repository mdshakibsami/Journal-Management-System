/**
 * Journal Service
 * Handles all journal-related API calls
 *
 * NOTE: These endpoints are placeholders. Update the API paths
 * when the backend journal endpoints are implemented.
 */

import api from "./api";

/**
 * Get all journals (public)
 * TODO: Update endpoint when backend is implemented
 * @param {object} params - Query parameters (page, limit, search)
 * @returns {Promise} API response with journals list
 */
export const getAllJournals = async (params = {}) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get("/journals", { params });
  return response.data;
};

/**
 * Get single journal by ID
 * TODO: Update endpoint when backend is implemented
 * @param {string} journalId - Journal ID
 * @returns {Promise} API response with journal details
 */
export const getJournalById = async (journalId) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get(`/journals/${journalId}`);
  return response.data;
};

/**
 * Create new journal (Editor/Admin only)
 * TODO: Update endpoint when backend is implemented
 * @param {object} journalData - Journal data
 * @returns {Promise} API response with created journal
 */
export const createJournal = async (journalData) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.post("/journals", journalData);
  return response.data;
};

/**
 * Update journal (Editor/Admin only)
 * TODO: Update endpoint when backend is implemented
 * @param {string} journalId - Journal ID
 * @param {object} journalData - Updated journal data
 * @returns {Promise} API response with updated journal
 */
export const updateJournal = async (journalId, journalData) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.put(`/journals/${journalId}`, journalData);
  return response.data;
};

/**
 * Delete journal (Admin only)
 * TODO: Update endpoint when backend is implemented
 * @param {string} journalId - Journal ID
 * @returns {Promise} API response
 */
export const deleteJournal = async (journalId) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.delete(`/journals/${journalId}`);
  return response.data;
};

/**
 * Get journal issues
 * TODO: Update endpoint when backend is implemented
 * @param {string} journalId - Journal ID
 * @returns {Promise} API response with journal issues
 */
export const getJournalIssues = async (journalId) => {
  // TODO: Verify endpoint with backend developer
  const response = await api.get(`/journals/${journalId}/issues`);
  return response.data;
};
