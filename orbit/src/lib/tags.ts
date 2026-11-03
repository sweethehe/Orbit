import type { PostgrestError } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';
import type { Tag } from '@/types/database';
import type { TagColor } from '@/constants/theme';

export type TagInput = { name: string; color: TagColor };

export async function fetchTags(): Promise<Tag[]> {
  const { data, error } = await supabase.from('tags').select('*').order('name');
  if (error) throw tagError(error);
  return data;
}

export async function createTag(input: TagInput): Promise<Tag> {
  const { data, error } = await supabase
    .from('tags')
    .insert({ name: input.name.trim(), color: input.color })
    .select()
    .single();
  if (error) throw tagError(error);
  return data;
}

export async function updateTag(id: string, input: TagInput): Promise<void> {
  const { error } = await supabase
    .from('tags')
    .update({ name: input.name.trim(), color: input.color })
    .eq('id', id);
  if (error) throw tagError(error);
}

export async function deleteTag(id: string): Promise<void> {
  const { error } = await supabase.from('tags').delete().eq('id', id);
  if (error) throw tagError(error);
}

// 23505 : code Postgres d'une contrainte unique non respectée, ici unique (user_id, name).
function tagError(error: PostgrestError): Error {
  if (error.code === '23505') return new Error('Un tag porte déjà ce nom.');
  return new Error('Impossible d’enregistrer le tag. Vérifiez votre connexion et réessayez.');
}
