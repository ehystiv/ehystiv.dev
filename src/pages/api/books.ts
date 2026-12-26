import { deleteBook, saveBook } from '../../lib/books';
import { ownerAction } from '../../lib/owner-action';

// Form data only: Astro rejects forms sent from other sites (security.checkOrigin)
export const POST = ownerAction(saveBook);
export const DELETE = ownerAction(deleteBook);
