import { fetcher } from '@/api/Fetcher';
import {
  UpdateVenueImagePayload,
  UploadVenueImageInput,
  VenueImageResponse,
} from '../types';

export const ownerVenueImageApi = {
  listByVenue: (venueId: string) =>
    fetcher<VenueImageResponse[]>({
      url: `/owner/venues/${venueId}/images`,
      method: 'GET',
    }),

  uploadImage: (venueId: string, input: UploadVenueImageInput) => {
    const formData = new FormData();
    formData.append('file', input.file);

    const params: Record<string, string> = {};
    if (input.resourceId) {
      params.resourceId = input.resourceId;
    }
    if (input.altText && input.altText.trim().length > 0) {
      params.altText = input.altText.trim();
    }

    return fetcher<VenueImageResponse>({
      url: `/owner/venues/${venueId}/images`,
      method: 'POST',
      data: formData,
      params,
    });
  },

  updateImage: (
    venueId: string,
    imageId: string,
    payload: UpdateVenueImagePayload,
  ) =>
    fetcher<VenueImageResponse>({
      url: `/owner/venues/${venueId}/images/${imageId}`,
      method: 'PATCH',
      data: payload,
    }),

  reorderImages: (venueId: string, imageIds: string[]) =>
    fetcher<VenueImageResponse[]>({
      url: `/owner/venues/${venueId}/images/reorder`,
      method: 'PUT',
      data: { imageIds },
    }),

  deleteImage: (venueId: string, imageId: string) =>
    fetcher<null>({
      url: `/owner/venues/${venueId}/images/${imageId}`,
      method: 'DELETE',
    }),
};
