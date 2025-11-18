sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "lib/currency.min"
], function(Controller, JSONModel, currency) {
    "use strict";

    return Controller.extend("com.fortify.demo.zui5fiori.controller.Dashboard", {
        onInit: function() {
            // Create a local model for dashboard data
            var oDashboardModel = new JSONModel({
                transactionCount: 0,
                productCount: 0,
                customerCount: 0,
                totalAmount: 0,
                pendingOrders: []
            });
            this.getView().setModel(oDashboardModel, "dashboard");

            // Load data from OData service
            this._loadDashboardData();
            
            // Load pending orders demo data
            this._loadPendingOrders();
        },

        _loadDashboardData: function() {
            var oModel = this.getOwnerComponent().getModel();
            var oDashboardModel = this.getView().getModel("dashboard");

            // Read orders data (use Orders entity set)
            if (typeof oModel.read === "function") {
                // OData V2-style model
                oModel.read("/Orders", {
                    success: function(oData) {
                        var aResults = oData.results;
                        this._processOrdersResults(aResults, oDashboardModel);
                    }.bind(this),
                    error: function(oError) {
                        console.error("Error loading dashboard data:", oError);
                        this._setDashboardDefaults(oDashboardModel);
                    }.bind(this)
                });
            } else if (typeof oModel.bindList === "function") {
                // OData V4 model - use a list binding and request contexts
                var oListBinding = oModel.bindList("/Orders");
                // request a large range; adjust if dataset is expected to be bigger
                oListBinding.requestContexts(0, 1000).then(function(aContexts) {
                    var aResults = aContexts.map(function(oContext) { return oContext.getObject(); });
                    this._processOrdersResults(aResults, oDashboardModel);
                }.bind(this)).catch(function(oError) {
                    console.error("Error loading dashboard data (v4):", oError);
                    this._setDashboardDefaults(oDashboardModel);
                }.bind(this));
            } else {
                console.error("OData model does not support read or bindList APIs", oModel);
                this._setDashboardDefaults(oDashboardModel);
            }
        },

        _processOrdersResults: function(aResults, oDashboardModel) {
            var iTxnCount = aResults.length;

            // Get unique products (pet_id) and customers
            var aProducts = {};
            var aCustomers = {};
            var fTotalAmount = 0;

            aResults.forEach(function(oOrder) {
                aProducts[oOrder.pet_id] = true;
                aCustomers[oOrder.customer_id] = true;
                if (oOrder.total_amount) {
                    fTotalAmount += parseFloat(oOrder.total_amount);
                }
            });

            var iProductCount = Object.keys(aProducts).length;
            var iCustomerCount = Object.keys(aCustomers).length;

            // Format amount using currency.js if available, otherwise use toFixed
            var sFormattedAmount;
            if (currency && currency.default) {
                sFormattedAmount = currency.default(fTotalAmount).format();
            } else if (typeof currency === 'function') {
                sFormattedAmount = currency(fTotalAmount).format();
            } else {
                sFormattedAmount = "$" + fTotalAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
            }

            // Update dashboard model with formatted amount
            oDashboardModel.setData({
                transactionCount: iTxnCount,
                productCount: iProductCount,
                customerCount: iCustomerCount,
                totalAmount: sFormattedAmount,
                pendingOrders: oDashboardModel.getProperty("/pendingOrders")
            });
        },

        _setDashboardDefaults: function(oDashboardModel) {
            oDashboardModel.setData({
                transactionCount: 0,
                productCount: 0,
                customerCount: 0,
                totalAmount: "$0.00",
                pendingOrders: oDashboardModel.getProperty("/pendingOrders")
            });
        },

        _loadPendingOrders: function() {
            var oDashboardModel = this.getView().getModel("dashboard");

            // Demo data for pending orders (PetStore appropriate)
            var aPendingOrders = [
                {
                    order_id: "ORD-1001",
                    pet_name: "Goldie",
                    customer_name: "Alice Johnson",
                    status: "PENDING",
                    order_date: "2025-11-10",
                    total_amount: "$800.00"
                },
                {
                    order_id: "ORD-1002",
                    pet_name: "Buddy",
                    customer_name: "Carlos M.",
                    status: "PROCESSING",
                    order_date: "2025-11-12",
                    total_amount: "$1200.00"
                },
                {
                    order_id: "ORD-1003",
                    pet_name: "Whiskers",
                    customer_name: "Maya Singh",
                    status: "PENDING",
                    order_date: "2025-11-11",
                    total_amount: "$750.00"
                },
                {
                    order_id: "ORD-1004",
                    pet_name: "Rex",
                    customer_name: "Tom Baker",
                    status: "CANCELLED",
                    order_date: "2025-11-09",
                    total_amount: "$1600.00"
                },
                {
                    order_id: "ORD-1005",
                    pet_name: "Puddles",
                    customer_name: "Sara Lee",
                    status: "PROCESSING",
                    order_date: "2025-11-08",
                    total_amount: "$400.00"
                }
            ];

            oDashboardModel.setProperty("/pendingOrders", aPendingOrders);
        },

        onNavToOrderSummary: function() {
            this.getOwnerComponent().getRouter().navTo("RouteOrderSummary");
        },

        onNavToPets: function() {
            this.getOwnerComponent().getRouter().navTo("RoutePets");
        },

        onNavToCustomers: function() {
            this.getOwnerComponent().getRouter().navTo("RouteCustomers");
        }
    });
});
