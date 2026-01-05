import api from './api';

/**
 * Recipe Service
 * Handles all API calls related to recipes
 */

/**
 * Get recipe list with filters and pagination
 * @param {Object} params - Filter parameters
 * @param {number} params.page - Current page
 * @param {number} params.per_page - Items per page
 * @param {string} params.order_column - Column to order by
 * @param {string} params.order_type - Order type ('asc' | 'desc')
 * @param {string} params.search - Search by recipe name
 * @returns {Promise<Object>}
 */
export const getRecipeList = async (params = {}) => {
  const queryParams = {
    paginate: params.paginate ?? 1,
    page: params.page ?? 1,
    per_page: params.per_page ?? 10,
    order_column: params.order_column ?? 'id',
    order_type: params.order_type ?? 'asc',
  };

  if (params.search) {
    queryParams.search = params.search;
  }

  if (params.status !== null && params.status !== undefined) {
    queryParams.status = params.status;
  }

  const response = await api.get('/admin/recipe', { params: queryParams });
  return response;
};

/**
 * Get recipe details by ID
 * @param {number} recipeId - Recipe ID
 * @returns {Promise<Object>}
 */
export const getRecipeDetail = async (recipeId) => {
  const response = await api.get(`/admin/recipe/show/${recipeId}`);
  return response;
};

/**
 * Create a new recipe
 * @param {Object} data - Recipe data
 * @param {string} data.name - Recipe name (required, max 255 chars, unique)
 * @param {number} data.status - Recipe status (required, 5=ACTIVE, 10=INACTIVE)
 * @param {string} data.unit - Unit of measurement (optional, max 50 chars)
 * @returns {Promise<Object>}
 */
export const createRecipe = async (data) => {
  const response = await api.post('/admin/recipe', data);
  return response;
};

/**
 * Update an existing recipe
 * @param {number} recipeId - Recipe ID
 * @param {Object} data - Recipe data
 * @param {string} data.name - Recipe name (required, max 255 chars, unique)
 * @param {number} data.status - Recipe status (required, 5=ACTIVE, 10=INACTIVE)
 * @param {string} data.unit - Unit of measurement (optional, max 50 chars)
 * @returns {Promise<Object>}
 */
export const updateRecipe = async (recipeId, data) => {
  const response = await api.put(`/admin/recipe/${recipeId}`, data);
  return response;
};

/**
 * Delete a recipe (soft delete)
 * @param {number} recipeId - Recipe ID
 * @returns {Promise<Object>}
 */
export const deleteRecipe = async (recipeId) => {
  const response = await api.delete(`/admin/recipe/${recipeId}`);
  return response;
};

/**
 * Get recipe ingredients list
 * @param {number} recipeId - Recipe ID
 * @returns {Promise<Object>}
 */
export const getRecipeIngredients = async (recipeId) => {
  const response = await api.get('/admin/recipe/ingredient', {
    params: { recipe_id: recipeId },
  });
  return response;
};

/**
 * Add ingredients to a recipe
 * @param {Object} data - Ingredients data
 * @param {number} data.recipe_id - Recipe ID (required)
 * @param {Array} data.ingredients - Array of ingredients (required, min 1)
 * @param {number} data.ingredients[].ingredient_id - Ingredient ID (required)
 * @param {number} data.ingredients[].quantity - Quantity (required, min 0.01)
 * @returns {Promise<Object>}
 */
export const addRecipeIngredients = async (data) => {
  const response = await api.post('/admin/recipe/ingredient', data);
  return response;
};

/**
 * Delete an ingredient from a recipe
 * @param {number} recipeId - Recipe ID
 * @param {number} ingredientId - Ingredient ID
 * @returns {Promise<Object>}
 */
export const deleteRecipeIngredient = async (recipeId, ingredientId) => {
  const response = await api.delete(`/admin/recipe/ingredient/${recipeId}/${ingredientId}`);
  return response;
};
