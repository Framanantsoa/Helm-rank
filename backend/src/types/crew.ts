interface Document {
    id: number;
    name: string;
}

export interface Gender extends Document {}
export interface MemberShip extends Document {}
export interface Club extends Document {}

export interface Skipper extends Document {
    birthday: Date;
    gender: Gender;
    club: Club;
}

export interface CrewResult {
    clubId: number | string;
    clubName: string;
    skipperName: string;
    skipperGender: string;

    shipName: string;
    shipCategory: string;

    membershipCount: number;
    avgPosition: number | null;
}
