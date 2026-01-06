import { z } from "zod";

export const recipeSchema = z.object({
recipe:z.object({
  name: z.string(),
  ingredients: z.array(z.object({
    name: z.string().min(1),
    amount: z.string().min(1),
  })),  
  steps:z.array(z.string().min(1)),
})
})