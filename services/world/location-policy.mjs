/**
 * NEXUS World location disclosure policy.
 *
 * This module is a server-side projection gate: it never discovers a user's
 * location and never creates consent. It only projects a previously captured
 * device location after an accepted friendship and explicit, unexpired grant.
 * Do not send raw location objects directly to multiplayer broadcasts.
 */
const MAX_EXACT_AGE_MS = 2 * 60 * 1000;
const MAX_APPROX_AGE_MS = 15 * 60 * 1000;
const MAX_EXACT_ACCURACY_M = 100;

function finite(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function validCoordinates(location) {
  return location && finite(location.latitude) && finite(location.longitude) &&
    location.latitude >= -90 && location.latitude <= 90 &&
    location.longitude >= -180 && location.longitude <= 180;
}
function validExpiry(expiresAt, now) {
  const expiry = typeof expiresAt === "number" ? expiresAt : Date.parse(expiresAt);
  return Number.isFinite(expiry) && expiry > now;
}
function acceptedFriendship(friendship, ownerId, viewerId) {
  return friendship?.status === "accepted" &&
    ((friendship.ownerId === ownerId && friendship.viewerId === viewerId) ||
     (friendship.ownerId === viewerId && friendship.viewerId === ownerId));
}
function base(ownerId, now) {
  return { schema: "gaia.location-projection.v1", subjectId: ownerId, generatedAt: new Date(now).toISOString() };
}

/**
 * @param {object} input
 * @param {string} input.ownerId
 * @param {string} input.viewerId
 * @param {{status:string,ownerId:string,viewerId:string}} input.friendship
 * @param {{ownerConsent:boolean,mode:"hidden"|"approximate"|"exact",expiresAt:number|string,revokedAt?:number|null}} input.grant
 * @param {{verified:boolean}} input.ownerAccount
 * @param {{verified:boolean}} input.viewerAccount
 * @param {{latitude:number,longitude:number,accuracyM:number,timestamp:number,plusCode?:string}} [input.physical]
 * @param {{worldId:string,districtId?:string,roomId?:string,x:number,y:number,z:number,updatedAt:number}} [input.virtual]
 * @param {boolean} [input.virtualPresenceConsent]
 * @param {number} [input.now]
 */
export function projectLocationForViewer(input) {
  const now = finite(input?.now) ? input.now : Date.now();
  const ownerId = typeof input?.ownerId === "string" ? input.ownerId : "";
  const viewerId = typeof input?.viewerId === "string" ? input.viewerId : "";
  if (!ownerId || !viewerId || ownerId === viewerId) return { visibility: "hidden", location: null };
  if (!acceptedFriendship(input.friendship, ownerId, viewerId)) return { visibility: "hidden", location: null };

  const ownerVerified = input.ownerAccount?.verified === true;
  const viewerVerified = input.viewerAccount?.verified === true;
  const grant = input.grant || {};
  const grantActive = grant.ownerConsent === true && (grant.revokedAt === undefined || grant.revokedAt === null) &&
    validExpiry(grant.expiresAt, now);

  // Virtual presence is an independent opt-in. It never implies physical tracking.
  if (input.virtualPresenceConsent === true && ownerVerified && viewerVerified &&
      input.virtual && typeof input.virtual.worldId === "string" &&
      finite(input.virtual.x) && finite(input.virtual.y) && finite(input.virtual.z) &&
      now - input.virtual.updatedAt >= 0 && now - input.virtual.updatedAt <= MAX_EXACT_AGE_MS) {
    return {
      visibility: "virtual",
      location: {
        ...base(ownerId, now),
        worldId: input.virtual.worldId,
        districtId: typeof input.virtual.districtId === "string" ? input.virtual.districtId : null,
        roomId: typeof input.virtual.roomId === "string" ? input.virtual.roomId : null,
        position: { x: input.virtual.x, y: input.virtual.y, z: input.virtual.z },
        updatedAt: new Date(input.virtual.updatedAt).toISOString()
      }
    };
  }

  if (!ownerVerified || !viewerVerified || !grantActive || grant.mode === "hidden") {
    return { visibility: "hidden", location: null };
  }
  const p = input.physical;
  if (!validCoordinates(p) || !finite(p.timestamp) || now - p.timestamp < 0) {
    return { visibility: "hidden", location: null };
  }
  const age = now - p.timestamp;

  if (grant.mode === "exact" && age <= MAX_EXACT_AGE_MS &&
      finite(p.accuracyM) && p.accuracyM > 0 && p.accuracyM <= MAX_EXACT_ACCURACY_M) {
    return {
      visibility: "exact",
      location: {
        ...base(ownerId, now),
        latitude: p.latitude,
        longitude: p.longitude,
        accuracyM: p.accuracyM,
        plusCode: typeof p.plusCode === "string" ? p.plusCode : null,
        updatedAt: new Date(p.timestamp).toISOString()
      }
    };
  }

  if ((grant.mode === "approximate" || grant.mode === "exact") && age <= MAX_APPROX_AGE_MS) {
    // Deliberately coarse (~1.1 km latitude cells); never return a Plus Code or street address.
    return {
      visibility: "approximate",
      location: {
        ...base(ownerId, now),
        cell: {
          latitude: Math.round(p.latitude * 100) / 100,
          longitude: Math.round(p.longitude * 100) / 100
        },
        updatedAt: new Date(p.timestamp).toISOString()
      }
    };
  }
  return { visibility: "hidden", location: null };
}

export const LOCATION_DISCLOSURE_LIMITS = Object.freeze({
  maxExactAgeMs: MAX_EXACT_AGE_MS,
  maxApproximateAgeMs: MAX_APPROX_AGE_MS,
  maxExactAccuracyMeters: MAX_EXACT_ACCURACY_M
});
