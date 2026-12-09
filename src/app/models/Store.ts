import { User } from "./User";

export interface Store{
    id : number;
    name :  string;
    address : string;
    latitude : number;
    longitude : number;
    owner : User;
    ownerId: number;
}

export interface StoreCreationRequest {
    id: number;
    name: string;
    address: string;
    latitude: number;
    longitude: number;

    ownerId: number;
    ownerName: string;
    ownerLastName: string;
    ownerEmail: string;

    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    createdAt: string;
}

export interface StoreRequest {
    name: string;
    address: string;
    latitude: number;
    longitude: number;
}

export interface StoreUpdateRequest extends StoreRequest {
  id: number;
}