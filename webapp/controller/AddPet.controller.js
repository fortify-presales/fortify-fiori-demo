sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], function(Controller, JSONModel, MessageToast) {
    "use strict";

    return Controller.extend("com.fortify.demo.zui5fiori.controller.AddPet", {
        onInit: function() {
            console.log("AddPet controller initialized");
            
            // Create a model to hold form data
            var oFormModel = new JSONModel({
                pet_id: "",
                name: "",
                description: ""
            });
            this.getView().setModel(oFormModel, "addPet");
        },

        onNavBack: function() {
            this.getOwnerComponent().getRouter().navTo("RoutePets");
        },

        onCancel: function() {
            this._clearForm();
            this.onNavBack();
        },

        onSavePet: function() {
            var oModel = this.getView().getModel("addPet");
            var oData = oModel.getData();
            
            // Validate form
            if (!this._validateForm(oData)) {
                this._showMessage("Please fill in all required fields", "Error");
                return;
            }
            
            // Create XML content
            var sXmlContent = this._generateXML(oData);
            
            // Save to file using browser download
            this._saveToFile(sXmlContent, "pet_" + oData.pet_id + ".xml");
            
            // Show success message
            this._showMessage("Pet saved successfully to XML file!", "Success");
            MessageToast.show("Pet " + oData.pet_id + " saved to XML file");
            
            // Clear form
            this._clearForm();
        },

        _validateForm: function(oData) {
            if (!oData.pet_id || oData.pet_id.trim() === "") {
                return false;
            }
            if (!oData.name || oData.name.trim() === "") {
                return false;
            }
            return true;
        },

        _generateXML: function(oData) {
            var sTimestamp = new Date().toISOString();
            
            // Intentionally NOT escaping XML to mirror original sample
            var sXml = '<?xml version="1.0" encoding="UTF-8"?>\n';
            sXml += '<pet>\n';
            sXml += '  <header>\n';
            sXml += '    <created>' + sTimestamp + '</created>\n';
            sXml += '    <source>ABAP PetStore - Add Pet Form</source>\n';
            sXml += '  </header>\n';
            sXml += '  <data>\n';
            sXml += '    <pet_id>' + oData.pet_id + '</pet_id>\n';
            sXml += '    <name>' + oData.name + '</name>\n';
            sXml += '    <description>' + oData.description + '</description>\n';
            sXml += '  </data>\n';
            sXml += '</pet>';
            
            return sXml;
        },

        _saveToFile: function(sContent, sFilename) {
            var blob = new Blob([sContent], { type: 'application/xml' });
            var link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);
            link.download = sFilename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(link.href);
        },

        _clearForm: function() {
            var oModel = this.getView().getModel("addPet");
            oModel.setData({
                pet_id: "",
                name: "",
                description: ""
            });
            this._hideMessage();
        },

        _showMessage: function(sText, sType) {
            var oMessageStrip = this.byId("messageStrip");
            if (oMessageStrip) {
                oMessageStrip.setText(sText);
                oMessageStrip.setType(sType);
                oMessageStrip.setVisible(true);
            }
        },

        _hideMessage: function() {
            var oMessageStrip = this.byId("messageStrip");
            if (oMessageStrip) {
                oMessageStrip.setVisible(false);
            }
        }
    });
});
