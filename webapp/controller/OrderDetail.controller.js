sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/core/UIComponent"
], function(Controller, JSONModel, UIComponent) {
    "use strict";
    return Controller.extend("com.fortify.demo.zui5fiori.controller.OrderDetail", {
        onInit: function() {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteOrderDetail").attachPatternMatched(this._onObjectMatched, this);
        },
        _onObjectMatched: function(oEvent) {
            var args = oEvent.getParameter("arguments");
            var oModel = this.getOwnerComponent().getModel();
            var sId = args.id;
            // Build key literal for numeric or string id
            var sKey = (/^\d+$/.test(sId)) ? sId : ("'" + String(sId).replace(/'/g, "''") + "'");

            if (typeof oModel.read === 'function') {
                // OData V2-style read for single entity
                oModel.read(`/Orders(${sKey})`, {
                    success: function(oData) {
                            // Convert Edm.Date (YYYY-MM-DD) to JS Date for view formatting
                            if (oData && oData.order_date && typeof oData.order_date === 'string') {
                                var m = oData.order_date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
                                if (m) {
                                    oData.order_date = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
                                } else {
                                    var tmp = new Date(oData.order_date);
                                    if (!isNaN(tmp.getTime())) {
                                        oData.order_date = tmp;
                                    }
                                }
                            }
                            this.getView().setModel(new JSONModel(oData), "detail");
                        }.bind(this),
                    error: function(oError) {
                        console.error("Error loading order detail:", oError);
                    }
                });
            } else if (typeof oModel.bindContext === 'function') {
                // OData V4 - bind to a single entity and request its object
                var oContextBinding = oModel.bindContext(`/Orders(${sKey})`);
                oContextBinding.requestObject().then(function(oObject) {
                    if (oObject && oObject.order_date && typeof oObject.order_date === 'string') {
                        var m = oObject.order_date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
                        if (m) {
                            oObject.order_date = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
                        } else {
                            var tmp2 = new Date(oObject.order_date);
                            if (!isNaN(tmp2.getTime())) {
                                oObject.order_date = tmp2;
                            }
                        }
                    }
                    this.getView().setModel(new JSONModel(oObject), "detail");
                }.bind(this)).catch(function(oError) {
                    console.error("Error loading order detail (v4):", oError);
                });
            } else {
                console.error("OData model does not support read or bindContext APIs", oModel);
            }
        },
        onNavBack: function() {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteOrderSummary");
        },

        onSendQuery: function() {
            var oDetailModel = this.getView().getModel("detail");
            var sOrderId = oDetailModel.getProperty("/id");

            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteQueryTxn", {
                id: sOrderId
            });
        }
    });
});
