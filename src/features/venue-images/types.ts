export interface VenueImageResponse {
  id: string;
  venueId: string;
  resourceId: string | null;
  resourceName: string | null;
  url: string;
  contentType: string;
  sizeBytes: number;
  altText: string | null;
  sortOrder: number;
  createdAt: string;
}

export interface UploadVenueImageInput {
  file: File;
  resourceId?: string;
  altText?: string;
}

export interface UpdateVenueImagePayload {
  altText?: string;
  resourceId?: string;
  clearResourceId?: boolean;
  sortOrder?: number;
}
