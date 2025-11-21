namespace javys.mka;
using { managed, cuid } from '@sap/cds/common';

entity AssetMaster : managed, cuid {
    key ID : UUID;
    AssetNumber : String(20);
    Description : String(100);
    InventoryNumber : String(20);
    ResponsibleUser : String(50); // mail
    CostCenter : String(20);
    CurrentLocation : String(20);
    CurrentRoom : String(10);
    Status : String(20) default 'Active'; 
}

entity UpdateProtocol : managed, cuid {
    key ID : UUID;
    Requester : String(50);
    RequestDate : DateTime;
    ProposedLocation : String(20);
    ProposedRoom : String(10);
    
    Justification : String(500);
    Status : String(20) default 'Pending'; 
    WorkflowInstanceID : String(100);
    
    // Association to the assets included in this protocol
    Items : Composition of many ProtocolAssets on Items.Protocol = $self;
}

// 3. Protocol Assets (Link Table)
entity ProtocolAssets : cuid {
    key ID : UUID;
    Protocol : Association to UpdateProtocol;
    Asset : Association to AssetMaster;
}