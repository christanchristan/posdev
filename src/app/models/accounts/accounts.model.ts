export class Accounts {
    acname!: string;
    acnumber!: string;
    actype!: string;
    userId!: string;
    companyId!: string;
    status!: boolean;
  
    constructor(data: any) {
      this.acname = data.accountname || '';
      this.acnumber = data.accountnumber || '';
      this.actype = data.accounttype || '';
      this.userId = data.userId || '';
      this.companyId = data.companyId || '';
      
      this.status = data.status || true;
    }
  }
  