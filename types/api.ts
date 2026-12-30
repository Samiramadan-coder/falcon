// The shape every API answer shares.
export type Envelope<T> = { success: boolean; message: string; data: T };

export type PageMeta = {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
};

// One page of a list.
export type Page<T> = Envelope<T[]> & { meta: PageMeta };
