# Fortify Fiori (UI5) Demo

This repository contains some sample SAP UI5/JavaScript code that can be scanned using SAST tools such as [OpenText Application Security](https://www.opentext.com/en-gb/products/application-security) tools. It is intended to be used alongside the backend `Z_ABAP_PETSTORE` application available [here](https://github.com/fortify-presales/fortify-abap-demo).

Please note: although this repo is MIT licensed, the SAP licenses are not - follow the instructions below to retrieve a license key. 

## Requirements

- 16GB RAM
- NodeJS
- Visual Studio Code with SAP Fiori tools installed

## Deploying ABAP PetStore service

Please see: [here](https://github.com/fortify-presales/fortify-abap-demo)

## Testing PetStore App locally

TBD

## Deploying PetStore App to Fiori Launchpad

TBD

## How to connect to Fiori Launchpad

Open a browser window and navigate to:

https://vhcala4hci:50001/sap/bc/ui2/flp?sap-client=001&sap-language=EN

Note: The first time you connect using a web browser, you may see a warning about the security certificate.This is because the certificate is self-signed. You can ignore this warning and proceed to the website.

loLogin gon as **DEVELOPER** using the following credentials:

- User: `DEVELOPER`
- Password: `ABAPtr2023#00`

It might take a while to login and load the initial view the first time.

---
kadraman (klee2@opentext.com)
