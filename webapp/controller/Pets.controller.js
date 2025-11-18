sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function(Controller, Filter, FilterOperator) {
    "use strict";

    return Controller.extend("com.fortify.demo.zui5fiori.controller.Pets", {
        onInit: function() {
            // nothing to initialize locally; view is bound to /Pets
        },

        onAfterRendering: function() {
            // Ensure V4 list binding requests data when needed
            this._ensurePetsLoaded();
        },

        _ensurePetsLoaded: function() {
            var oTable = this.byId("petsTable");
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
                    console.warn("Pets binding request failed:", oError);
                });
            }
        },

        onSearch: function(oEvent) {
            var sQuery = oEvent.getParameter("query");
            var oTable = this.byId("petsTable");
            var oBinding = oTable && oTable.getBinding("items");

            if (!oBinding) {
                return;
            }

            var aFilters = [];
            if (sQuery && sQuery.length > 0) {
                aFilters.push(new Filter({
                    filters: [
                        new Filter("id", FilterOperator.Contains, sQuery),
                        new Filter("name", FilterOperator.Contains, sQuery)
                    ],
                    and: false
                }));
            }

            oBinding.filter(aFilters);
        },

        onAddPet: function() {
            this.getOwnerComponent().getRouter().navTo("RouteAddPet");
        }
        ,

        formatSex: function(sSex) {
            var s = sSex;
            if (!s) {
                return "";
            }
            s = String(s).trim();
            var lower = s.toLowerCase();
            if (lower === 'm' || lower === 'male') {
                return 'Male';
            }
            if (lower === 'f' || lower === 'female') {
                return 'Female';
            }
            return s;
        },

        calculateAge: function(dateOfBirth) {
            if (!dateOfBirth) {
                return "";
            }
            // Accept strings like 'YYYY-MM-DD' or full ISO timestamps
            var d = new Date(dateOfBirth);
            if (isNaN(d.getTime())) {
                // try parsing YYYY-MM-DD manually
                var parts = String(dateOfBirth).split('-');
                if (parts.length >= 3) {
                    d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
                }
            }
            if (isNaN(d.getTime())) {
                return "";
            }
            var now = new Date();
            var age = now.getFullYear() - d.getFullYear();
            var m = now.getMonth() - d.getMonth();
            if (m < 0 || (m === 0 && now.getDate() < d.getDate())) {
                age--;
            }
            if (age < 0) {
                return "";
            }
            return age + (age === 1 ? ' yr' : ' yrs');
        }
    });
});
