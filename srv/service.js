const cds = require("@sap/cds");

module.exports = cds.service.impl(async function () {
  const { Assets, Protocols, ProtocolAssets } = this.entities;

  // 1. User Action: Request Location Update (From Asset List)
  this.on("requestLocationUpdate", "Assets", async (req) => {
    const selectedAssets = req.params || []; // IDs of selected rows
    const { ProposedLocation, ProposedRoom, Justification } = req.data;

    if (selectedAssets.length === 0)
      return req.error(400, "Select at least one asset.");

    // 1. Create the Protocol Record
    const protocolID = cds.utils.uuid();

    // FIX: Insert into 'Protocols' (the service entity), not 'UpdateProtocol'
    await INSERT.into(Protocols).entries({
      ID: protocolID,
      Requester: req.user.id || "System", // Handle missing user context
      RequestDate: new Date().toISOString(),
      ProposedLocation: ProposedLocation,
      ProposedRoom: ProposedRoom,
      Justification: Justification,
      Status: "Pending",
    });

    // 2. Link Assets and Update their Status
    for (const asset of selectedAssets) {
      // Create Link
      await INSERT.into(ProtocolAssets).entries({
        Protocol_ID: protocolID,
        Asset_ID: asset.ID,
      });

      // FIX: Update 'Assets' (the service entity)
      // Note: Since 'Assets' is read-only in the UI, we use internal privileges here automatically
      await UPDATE(Assets)
        .set({ Status: "In-Process" })
        .where({ ID: asset.ID });
    }

    console.log(`[MOCK] Workflow triggered for Protocol ${protocolID}`);
    req.info(`Update Protocol ${protocolID} created successfully.`);
  });

  // ---------------------------------------------------------
  // 2. Workflow Action: Approve
  // ---------------------------------------------------------
  // ---------------------------------------------------------
  // 2a. Step 1: Manager Approval
  // ---------------------------------------------------------
  this.on("approveProtocol", "Protocols", async (req) => {
    const protocolID = req.params[0].ID;

    // 1. Check current status
    const protocol = await SELECT.one.from(Protocols).where({ ID: protocolID });

    if (protocol.Status !== "Pending") {
      return req.error(
        400,
        "Manager can only approve protocols that are Pending."
      );
    }

    // 2. Update Status to intermediate state
    // We DO NOT move the assets yet. We just move the paperwork to the next desk.
    await UPDATE(Protocols)
      .set({ Status: "Waiting for Garant" })
      .where({ ID: protocolID });

    req.info("Manager Approved. Forwarded to Garant Okruhu.");
  });

  // ---------------------------------------------------------
  // 2b. Step 2: Garant Approval (The Final Step)
  // ---------------------------------------------------------
  this.on("garantApprove", "Protocols", async (req) => {
    const protocolID = req.params[0].ID;

    // 1. Check current status
    const protocol = await SELECT.one.from(Protocols).where({ ID: protocolID });

    if (protocol.Status !== "Waiting for Garant") {
      return req.error(400, "Garant can only approve after Manager approval.");
    }

    // 2. NOW we do the heavy lifting (Moving Assets)
    const links = await SELECT.from(ProtocolAssets).where({
      Protocol_ID: protocolID,
    });

    for (const link of links) {
      await UPDATE(Assets)
        .set({
          CurrentLocation: protocol.ProposedLocation,
          CurrentRoom: protocol.ProposedRoom,
          Status: "Active",
        })
        .where({ ID: link.Asset_ID });
    }

    // 3. Set Final Status
    await UPDATE(Protocols)
      .set({ Status: "Approved" })
      .where({ ID: protocolID });

    req.info("Garant Approved. Assets successfully relocated.");
  });

  // 3. Workflow Action: Reject
  this.on("rejectProtocol", "Protocols", async (req) => {
    const protocolID = req.params[0].ID;

    // Get Linked Assets
    const links = await SELECT.from(ProtocolAssets).where({
      Protocol_ID: protocolID,
    });

    // Unlock Assets (Revert status only)
    for (const link of links) {
      await UPDATE(Assets)
        .set({ Status: "Active" })
        .where({ ID: link.Asset_ID });
    }

    // Update Protocol Status
    await UPDATE(Protocols)
      .set({ Status: "Rejected" })
      .where({ ID: protocolID });

    return "Protocol Rejected. Assets unlocked.";
  });

  // ---------------------------------------------------------
  // 4. Document Service (Mock)
  // ---------------------------------------------------------
  this.on("generatePDF", "Protocols", async (req) => {
    // Instead of returning a file, we send a "Toast" message to the UI
    const message = "Success: PDF generated for Protocol " + req.params[0].ID;
    req.info(message);
  });
});
