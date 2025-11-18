sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function(Controller, JSONModel, MessageToast, MessageBox) {
    "use strict";

    return Controller.extend("com.fortify.demo.zui5fiori.controller.AddCustomer", {
        onInit: function() {
            var oViewModel = new JSONModel({
                id: "",
                first_name: "",
                last_name: "",
                email: ""
            });
            this.getView().setModel(oViewModel, "addCustomer");
        },

        onNavBack: function() {
            this.getOwnerComponent().getRouter().navTo("RouteCustomers");
        },

        onCancel: function() {
            this._clearForm();
            this.onNavBack();
        },

        onSaveCustomer: function() {
            var oView = this.getView();
            var oAdd = oView.getModel("addCustomer").getData();
            var oComponent = this.getOwnerComponent();
            var oModel = oComponent.getModel();

            // Simple validation: require id and first name
            if (!oAdd.id || !oAdd.first_name) {
                this._showMessage("Please enter at least ID and First Name", "Reject");
                return;
            }

            var oPayload = {
                id: oAdd.id,
                first_name: oAdd.first_name,
                last_name: oAdd.last_name || "",
                email: oAdd.email || ""
            };

            // Try list binding create (preferred for OData v4 list binding)
            try {
                if (oModel && oModel.bindList) {
                    var oListBinding = oView.byId("customersTable") && oView.byId("customersTable").getBinding("items");
                    if (oListBinding && typeof oListBinding.create === "function") {
                        var oContext = oListBinding.create(oPayload);
                        if (oContext && oContext.created) {
                            oContext.created().then(function() {
                                MessageToast.show("Customer created successfully");
                                this.getOwnerComponent().getRouter().navTo("RouteCustomers");
                            }.bind(this)).catch(function(err) {
                                MessageBox.error("Failed to create customer: " + (err && err.message ? err.message : JSON.stringify(err)));
                            });
                            return;
                        }
                    }
                }
            } catch (e) {
                console.warn("List binding create not available, falling back to model.create", e);
            }

            // Fallback to model.create (works for many adapters)
            if (oModel && typeof oModel.create === "function") {
                oModel.create("/Customers", oPayload, {
                    success: function() {
                        MessageToast.show("Customer created successfully");
                        this.getOwnerComponent().getRouter().navTo("RouteCustomers");
                    }.bind(this),
                    error: function(oErr) {
                        MessageBox.error("Failed to create customer: " + (oErr && oErr.message ? oErr.message : JSON.stringify(oErr)));
                    }
                });
                return;
            }

            // Final fallback: export to JSON file if no create available
            var sContent = JSON.stringify(oPayload, null, 2);
            var sFileName = "new-customer.json";
            var blob = new Blob([sContent], { type: "application/json;charset=utf-8;" });
            if (window.navigator && window.navigator.msSaveOrOpenBlob) {
                window.navigator.msSaveOrOpenBlob(blob, sFileName);
            } else {
                var link = document.createElement('a');
                link.href = window.URL.createObjectURL(blob);
                link.download = sFileName;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
            MessageToast.show("Customer exported as JSON (no OData create available)." );
        },

        _clearForm: function() {
            var oModel = this.getView().getModel("addCustomer");
            oModel.setData({
                id: "",
                first_name: "",
                last_name: "",
                email: ""
            });
            this._hideMessage();
        },

        _showMessage: function(sText, sType) {
            var oMessageStrip = this.byId("addCustomerMessageStrip");
            if (oMessageStrip) {
                oMessageStrip.setText(sText);
                oMessageStrip.setType(sType || "Information");
                oMessageStrip.setVisible(true);
            } else {
                // fallback
                MessageToast.show(sText);
            }
        },

        _hideMessage: function() {
            var oMessageStrip = this.byId("addCustomerMessageStrip");
            if (oMessageStrip) {
                oMessageStrip.setVisible(false);
            }
        }
    });
});
