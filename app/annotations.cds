using { AssetManagementService } from '../srv/service';

// 1. Assets List Report
annotate AssetManagementService.Assets with @(
    UI: {
        SelectionFields: [ Description, ResponsibleUser, CurrentLocation, Status ],
        LineItem: [
            { Value: AssetNumber, Label: 'Asset No.' },
            { Value: Description, Label: 'Description' },
            { Value: CurrentLocation, Label: 'Location' },
            { Value: Status, Label: 'Status' },
            // Connect the Action to the UI Table
            { $Type: 'UI.DataFieldForAction', Action: 'AssetManagementService.requestLocationUpdate', Label: 'Request Location Update' }
        ]
    }
);

// 2. Protocols Object Page
annotate AssetManagementService.Protocols with @(
    UI: {
        LineItem: [
            { Value: RequestDate, Label: 'Date' },
            { Value: Status, Label: 'Status' },
            { Value: ProposedLocation, Label: 'New Loc' }
        ],
        HeaderInfo: {
            TypeName: 'Protocol',
            TypeNamePlural: 'Protocols',
            Title: { Value: ID } // Or a readable ID
        },
        Facets: [
            { $Type: 'UI.ReferenceFacet', Target: '@UI.FieldGroup#Main', Label: 'Details' },
            { $Type: 'UI.ReferenceFacet', Target: 'Items/@UI.LineItem', Label: 'Affected Assets' } // Show linked assets
        ],
        FieldGroup#Main: {
            Data: [
                { Value: ProposedLocation },
                { Value: ProposedRoom },
                { Value: Justification },
                { Value: Status }
            ]
        },
        // Add Buttons for Mock Workflow and PDF
        Identification: [
            { $Type: 'UI.DataFieldForAction', Action: 'AssetManagementService.approveProtocol', Label: 'Manager: Approve' },
            { $Type: 'UI.DataFieldForAction', Action: 'AssetManagementService.garantApprove', Label: 'Garant Approval' },
            { $Type: 'UI.DataFieldForAction', Action: 'AssetManagementService.rejectProtocol', Label: 'Manager: Reject' },
            { $Type: 'UI.DataFieldForAction', Action: 'AssetManagementService.generatePDF', Label: 'Download PDF' }
        ]
    }
);

// List of assets inside the Protocol Page
annotate AssetManagementService.ProtocolAssets with @(
    UI.LineItem: [
        { Value: Asset.AssetNumber, Label: 'Asset Num' },
        { Value: Asset.Description, Label: 'Description' }
    ]
);