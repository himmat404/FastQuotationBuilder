export interface LineItem {
  id: string;
  description: string;
  hsn: string;
  qty: number;
  mrp: number;
  rate: number; // Unit price before tax
  taxPercent: number;
}

export interface BankDetails {
  name: string;
  ifsc: string;
  accountNo: string;
  bank: string;
}

export interface Address {
  name: string;
  mobile?: string;
  placeOfSupply?: string;
  addressLines?: string[];
}

export interface QuotationData {
  companyName: string;
  companyAddress: string;
  companyMobile: string;
  companyGstin: string;
  companyEmail: string;
  
  quotationNo: string;
  quotationDate: string;
  expiryDate: string;
  
  billTo: Address;
  shipTo: Address;
  
  items: LineItem[];
  
  bankDetails: BankDetails;
  terms: string;
}

export const INITIAL_DATA: QuotationData = {
  companyName: "Ishwar Mobile And Electronics",
  companyAddress: "PLOT NO.50 LINE NO.2 SHIVAJI PARK SAMBHAJI NAGAR CHINCHWAD PUNE 411019, Pune, Maharashtra, 411019",
  companyMobile: "9325405048",
  companyGstin: "27ATBPC1656Q1ZG",
  companyEmail: "ishwarelectronic1993@gmail.com",
  
  quotationNo: "4",
  quotationDate: "2025-11-26",
  expiryDate: "2025-12-03",
  
  billTo: {
    name: "Sanjay Khanchandani",
    mobile: "9370905405",
    placeOfSupply: "Maharashtra"
  },
  shipTo: {
    name: "Sanjay Khanchandani"
  },
  
  items: [
    {
      id: "1",
      description: "PORTRONICS CHYRO 10000MAH 15W MAGNETIC WIRELESS FAST CHARGING POWERBANK WITH MAGSAFE MOBILE STAND",
      hsn: "85078000",
      qty: 240,
      mrp: 2999,
      rate: 109.5,
      taxPercent: 18
    }
  ],
  
  bankDetails: {
    name: "Ishwar Mobile And Electronics",
    ifsc: "UTIB0002762",
    accountNo: "925020021491258",
    bank: "Axis Bank ,THERMAX CHOWK PIMPRI"
  },
  terms: `12 Months Brand Service Center Warranty without any physical damage.
  
PAYMENT TERMS:
50% ADVANCE ON ORDER CONFIRMATION.
50% ON DELIVERY AT STORE.

PAYMENT MODE- Online Transfer`
};