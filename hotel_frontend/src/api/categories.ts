import http from './http'
import type { Category, CategoryData } from '@/types/api'

export async function getCategories(): Promise<Category[]> {
  const response = await http.get<Category[]>('/categories')
  return response.data
}

export async function createCategory(data: CategoryData): Promise<Category> {
  const response = await http.post<Category>('/categories', data)
  return response.data
}

export async function updateCategory(id: number, data: Partial<CategoryData>): Promise<Category> {
  const response = await http.patch<Category>(`/categories/${id}`, data)
  return response.data
}

export async function deleteCategory(id: number): Promise<void> {
  await http.delete(`/categories/${id}`)
}
