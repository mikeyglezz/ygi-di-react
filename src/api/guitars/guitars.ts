import { supabase } from '../../lib/supabase';
import type { Guitar, NewGuitar } from '../../types';

/** A row of the `guitars` table, as Supabase returns it. */
type GuitarRow = {
  id: number;
  name: string;
  description: string;
  price: number;
  /** Path of the file inside the `guitars` bucket. */
  image: string;
};

/** Table of the catalogue. */
const TABLE = 'guitars';

/** Storage bucket with the guitar images. */
const BUCKET = 'guitars';

/** Columns read from the table. */
const COLUMNS = 'id, name, description, price, image';

/** Turns a row of the table into the guitar the app uses. */
const toGuitar = (row: GuitarRow): Guitar => ({
  id: Number(row.id),
  name: row.name,
  description: row.description,
  price: Number(row.price),
  image: supabase.storage.from(BUCKET).getPublicUrl(row.image).data.publicUrl,
});

/**
 * Reads the whole catalogue, ordered by id.
 *
 * @throws If Supabase answers with an error.
 */
export const getGuitars = async (): Promise<Guitar[]> => {
  const { data, error } = await supabase
    .from(TABLE)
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
    .from(TABLE)
    .select(COLUMNS)
    .eq('id', id)
    .maybeSingle()
    .overrideTypes<GuitarRow, { merge: false }>();

  if (error) throw error;

  return data ? toGuitar(data) : null;
};

/** Builds a unique path for an uploaded image: `1730000000000-foto.jpg`. */
const toImagePath = (file: File) =>
  `${Date.now()}-${file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-')}`;

/**
 * Uploads the image to the bucket and inserts the guitar.
 *
 * The two steps are not a transaction: Storage and Postgres cannot be
 * grouped from the client. The image goes first so that, if the insert
 * fails, the worst case is an unused file in the bucket and never a row
 * whose image does not exist.
 *
 * @returns The guitar as stored, with its new id and the URL of its image.
 * @throws An error with the message from Supabase when the upload or the
 * insert fails.
 */
export const createGuitar = async (input: NewGuitar): Promise<Guitar> => {
  const path = toImagePath(input.image);

  const upload = await supabase.storage.from(BUCKET).upload(path, input.image);
  if (upload.error) throw new Error(upload.error.message);

  const { data, error } = await supabase
    .from(TABLE)
    .insert({
      name: input.name,
      description: input.description,
      price: input.price,
      image: path,
    })
    .select(COLUMNS)
    .single()
    .overrideTypes<GuitarRow, { merge: false }>();

  if (error) throw new Error(error.message);

  return toGuitar(data);
};
