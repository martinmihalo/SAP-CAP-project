using { javys.mka as db } from '../db/schema';

service AssetManagementService {
    @readonly
    entity Assets as projection on db.AssetMaster actions {
        action requestLocationUpdate(
            ProposedLocation: String, 
            ProposedRoom: String, 
            Justification: String
        );
    };

    entity Protocols as projection on db.UpdateProtocol actions {
        action approveProtocol();
        action garantApprove();
        action rejectProtocol();
        action generatePDF();
    };
    
    entity ProtocolAssets as projection on db.ProtocolAssets;
}