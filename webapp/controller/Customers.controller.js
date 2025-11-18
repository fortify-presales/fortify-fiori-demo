sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function(Controller, Filter, FilterOperator) {
    "use strict";

    return Controller.extend("com.fortify.demo.zui5fiori.controller.Customers", {
        onInit: function() {
            // nothing to initialize locally; view is bound to /Customers
        },

        onAfterRendering: function() {
            // ensure v4 list binding loads data
            this._ensureCustomersLoaded();
        },

        _ensureCustomersLoaded: function() {
            var oTable = this.byId("customersTable");
            if (!oTable) {
                return;
            }
            var oBinding = oTable.getBinding("items");
            if (!oBinding) {
                return;
            }

            if (typeof oBinding.requestContexts === "function") {
                oBinding.requestContexts(0, 200).then(function() {
                    oBinding.refresh();
                }).catch(function(oError) {
                    console.warn("Customers binding request failed:", oError);
                });
            }
        },

        onSearch: function(oEvent) {
            var sQuery = oEvent.getParameter("query");
            var oTable = this.byId("customersTable");
            var oBinding = oTable && oTable.getBinding("items");

            if (!oBinding) {
                return;
            }

            var aFilters = [];
            if (sQuery && sQuery.length > 0) {
                aFilters.push(new Filter({
                    filters: [
                        new Filter("id", FilterOperator.Contains, sQuery),
                        new Filter("first_name", FilterOperator.Contains, sQuery),
                        new Filter("last_name", FilterOperator.Contains, sQuery),
                        new Filter("email", FilterOperator.Contains, sQuery)
                    ],
                    and: false
                }));
            }

            oBinding.filter(aFilters);
        },

        onAddCustomer: function() {
            this.getOwnerComponent().getRouter().navTo("RouteAddCustomer");
        }
    });
});
