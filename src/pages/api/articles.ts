import { deleteArticle, saveArticle } from '../../lib/editor';
import { ownerAction } from '../../lib/owner-action';

// Form data only: Astro rejects forms sent from other sites (security.checkOrigin)
export const POST = ownerAction(saveArticle);
export const DELETE = ownerAction(deleteArticle);
