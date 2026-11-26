import { supabase } from '../../lib/supabase';
import type { Guitar } from '../../types';

/** A row of the `guitars` table, as Supabase returns it. */
type GuitarRow = {
  id: number;
  name: string;
  description: string;
  price: number;
  /** Path of the file inside the `guitars` bucket. */
  image: string;
};

const COLUMNS = 'id, name, description, price, image';

/** Turns a row of the table into the guitar the app uses. */
const toGuitar = (row: GuitarRow): Guitar => ({
  id: Number(row.id),
  name: row.name,
  description: row.description,
  price: Number(row.price),
  image: supabase.storage.from('guitars').getPublicUrl(row.image).data
    .publicUrl,
});

/**
 * Reads the whole catalogue, ordered by id.
 *
 * @throws If Supabase answers with an error.
 */
export const getGuitars = async (): Promise<Guitar[]> => {
  const { data, error } = await supabase
    .from('guitars')
    .select(COLUMNS)
    .order('id')
    .overrideTypes<GuitarRow[], { merge: false }>();

  if (error) throw error;

  return data.map(toGuitar);
};

/**
 * Reads one guitar by its id.
 *
 * @returns The guitar, or `null` when there is none with that id.
 * @throws If Supabase answers with an error.
 */
export const getGuitar = async (id: number): Promise<Guitar | null> => {
  const { data, error } = await supabase
    .from('guitars')
    .select(COLUMNS)
    .eq('id', id)
    .maybeSingle()
    .overrideTypes<GuitarRow, { merge: false }>();

  if (error) throw error;

  return data ? toGuitar(data) : null;
};
