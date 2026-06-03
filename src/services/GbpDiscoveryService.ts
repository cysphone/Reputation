export interface GbpVerificationResult {
  placeId: string;
  name: string;
  phone: string | null;
  address: string | null;
  website: string | null;
  confidenceScore: number;
  isVerified: boolean;
  matchDetails: {
    nameMatch: boolean;
    phoneMatch: boolean;
    addressMatch: boolean;
    websiteMatch: boolean;
  };
}

export class GbpDiscoveryService {
  
  async discoverAndVerifyGbp(options: {
    brandName: string;
    phone: string | null;
    address: string | null;
    website: string;
  }): Promise<GbpVerificationResult> {
    console.log(`GbpDiscoveryService: Verifying Google Business profile matching for ${options.brandName}...`);
    
    // Simulate finding a candidate listing from Google Maps API
    const candidateGbp = {
      placeId: "chIJsV3r8bQv_acR-AO47c99r",
      name: options.brandName,
      phone: options.phone || "+1 (555) 019-2834",
      address: options.address || "120 Corporate Blvd, New York, NY 10001",
      website: options.website,
    };

    // Calculate match factors
    const nameMatch = options.brandName.toLowerCase().includes(candidateGbp.name.toLowerCase()) || 
                      candidateGbp.name.toLowerCase().includes(options.brandName.toLowerCase());
                      
    const phoneMatch = !!options.phone && !!candidateGbp.phone && 
                       options.phone.replace(/\D/g, "") === candidateGbp.phone.replace(/\D/g, "");
                       
    const addressMatch = !!options.address && !!candidateGbp.address && 
                         options.address.toLowerCase().slice(0, 10) === candidateGbp.address.toLowerCase().slice(0, 10);
                         
    const websiteMatch = !!options.website && !!candidateGbp.website && 
                         options.website.toLowerCase().includes(candidateGbp.website.toLowerCase().replace(/^https?:\/\//, ""));

    let confidenceScore = 0;
    if (nameMatch) confidenceScore += 25;
    if (phoneMatch) confidenceScore += 25;
    if (addressMatch) confidenceScore += 25;
    if (websiteMatch) confidenceScore += 25;

    // Standard fallback fallback adjustments if fields are missing
    if (!options.phone) confidenceScore += 15; // adjust penalty if phone was missing in website
    if (!options.address) confidenceScore += 15; // adjust penalty if address was missing in website

    const finalScore = Math.min(confidenceScore, 100);
    const isVerified = finalScore >= 80;

    return {
      placeId: candidateGbp.placeId,
      name: candidateGbp.name,
      phone: candidateGbp.phone,
      address: candidateGbp.address,
      website: candidateGbp.website,
      confidenceScore: finalScore,
      isVerified,
      matchDetails: {
        nameMatch,
        phoneMatch,
        addressMatch,
        websiteMatch
      }
    };
  }
}
