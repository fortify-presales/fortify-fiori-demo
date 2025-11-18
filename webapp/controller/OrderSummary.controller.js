sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/format/DateFormat"
], function(Controller, Filter, FilterOperator, JSONModel, DateFormat) {
    "use strict";
    
    return Controller.extend("com.fortify.demo.zui5fiori.controller.OrderSummary", {
        onInit: function() {
            console.log("OrderSummary controller initialized");
            this._aFilters = {
                status: null,
                search: null
            };
            // Ensure Orders data is requested for OData V4 model bindings
            this._ensureOrdersLoaded();
        },

        _ensureOrdersLoaded: function() {
            var oTable = this.byId("cardTxnTable");
            if (!oTable) {
                return;
            }

            var oBinding = oTable.getBinding("items");
            if (oBinding && typeof oBinding.requestContexts === 'function') {
                // If using OData V4 bindings, rebind with $expand for navigation properties
                // so that _Pet and _Customer navigation properties are loaded.
                if (!this._ordersBoundWithExpand) {
                    try {
                        var oBindingInfo = oTable.getBindingInfo && oTable.getBindingInfo("items");
                        var oTemplate = oBindingInfo && oBindingInfo.template;
                        // Rebind items programmatically with $expand parameter; keep same template
                        oTable.unbindItems();
                        oTable.bindItems({
                            path: "/Orders",
                            template: oTemplate,
                            parameters: { $expand: "_Pet,_Customer" }
                        });
                        this._ordersBoundWithExpand = true;
                        // refresh binding reference
                        oBinding = oTable.getBinding("items");
                    } catch (e) {
                        console.warn("Could not rebind Orders with $expand, continuing with existing binding", e);
                    }
                }

                // Request first 200 contexts to trigger loading (with expanded nav props)
                oBinding.requestContexts(0, 200).then(function(aContexts) {
                    console.log("Orders loaded, contexts:", aContexts.length);
                    try {
                        oBinding.refresh();
                    } catch (e) {
                        // some bindings may not support refresh; ignore
                    }
                }).catch(function(oError) {
                    console.error("Error requesting Orders contexts:", oError);
                });
            } else {
                // If binding not yet available (view not rendered), attach updateFinished
                if (oTable.attachEventOnce) {
                    oTable.attachEventOnce("updateFinished", function() {
                        var oNewBinding = oTable.getBinding("items");
                        if (oNewBinding && typeof oNewBinding.requestContexts === 'function') {
                            oNewBinding.requestContexts(0, 200).then(function(aContexts) {
                                console.log("Orders loaded after updateFinished, contexts:", aContexts.length);
                            }).catch(function(oError) {
                                console.error("Error requesting Orders contexts after updateFinished:", oError);
                            });
                        }
                    });
                }
            }
        },
        
        onItemPress: function(oEvent) {
            console.log("onItemPress called!");
            var oItem = oEvent.getSource();
            console.log("Item:", oItem);
            var oContext = oItem.getBindingContext();
            console.log("Context:", oContext);
            
            if (!oContext) {
                console.error("No binding context found");
                return;
            }
            
            var sOrderId = oContext.getProperty("id");
            console.log("Navigating to OrderDetail for id:", sOrderId);
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteOrderDetail", {
                id: sOrderId
            });
        },

        onSearch: function(oEvent) {
            var sQuery = oEvent.getParameter("query");
            this._aFilters.search = sQuery;
            this._applyFilters();
        },

        onFilterChange: function(oEvent) {
            var oSource = oEvent.getSource();
            var sSelectedKey = oSource.getSelectedKey();
            this._aFilters.status = sSelectedKey;
            this._applyFilters();
        },

        onClearFilters: function() {
            // Clear all filter controls
            this.byId("statusFilter").setSelectedKey("");
            this.byId("txnSearchField").setValue("");

            // Clear internal filter state
            this._aFilters = {
                status: null,
                search: null
            };

            // Apply empty filters
            this._applyFilters();
        },

        _applyFilters: function() {
            var oTable = this.byId("cardTxnTable");
            var oBinding = oTable.getBinding("items");
            
            if (!oBinding) {
                return;
            }

            var aFilters = [];

            // Status filter
            if (this._aFilters.status) {
                aFilters.push(new Filter("status", FilterOperator.EQ, this._aFilters.status));
            }

            // Search filter (across multiple fields)
            if (this._aFilters.search) {
                var sQuery = this._aFilters.search;
                aFilters.push(new Filter({
                    filters: [
                        new Filter("id", FilterOperator.Contains, sQuery),
                        new Filter("pet_id", FilterOperator.Contains, sQuery),
                        new Filter("customer_id", FilterOperator.Contains, sQuery)
                    ],
                    and: false
                }));
            }

            oBinding.filter(aFilters);
        },

        onSendQuery: function() {
            this.getOwnerComponent().getRouter().navTo("RouteQueryTxn");
        }

        ,
        /**
         * Formatter used by the view to display `order_date` values.
         * Accepts Edm.Date strings (YYYY-MM-DD), Date objects, or timestamps.
         */
        formatOrderDate: function(vValue) {
            var DateFormat = sap.ui.require("sap/ui/core/format/DateFormat");
            if (!vValue) {
                return "";
            }

            var oDate;

            // If value is a string like 'YYYY-MM-DD' (Edm.Date), parse safely
            if (typeof vValue === 'string') {
                // Match YYYY-MM-DD
                var m = vValue.match(/^(\d{4})-(\d{2})-(\d{2})$/);
                if (m) {
                    var y = parseInt(m[1], 10);
                    var mo = parseInt(m[2], 10) - 1;
                    var d = parseInt(m[3], 10);
                    // Use local Date for display
                    oDate = new Date(y, mo, d);
                } else {
                    // Try Date constructor as fallback (handles ISO with time)
                    oDate = new Date(vValue);
                }
            } else if (vValue instanceof Date) {
                oDate = vValue;
            } else if (typeof vValue === 'number') {
                oDate = new Date(vValue);
            } else {
                // Unknown type
                return String(vValue);
            }

            if (!oDate || isNaN(oDate.getTime())) {
                return "";
            }

            var oFormat = DateFormat.getDateInstance({pattern: "dd/MM/yyyy"});
            return oFormat.format(oDate);
        }
    });
});
