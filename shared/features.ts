/**
 * Switches for parts of the shop that the owner can turn off for a while.
 * Used by both the pages and the server.
 */

/**
 * Referral programme (friends get 10% off, referrer earns 10% commission).
 * Off since 2026-12-19 (owner's decision). While off: no referral section on the home
 * page, no menu link, no referral-code box at checkout, /referral goes to the home page,
 * and the server ignores any referral code (no discount, no new commission).
 * Admin pages and commissions already earned are unchanged. Set to true to bring it back.
 */
export const REFERRAL_PROGRAM_ON = false;
