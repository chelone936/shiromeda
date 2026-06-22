export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Catalog: undefined;
  Cart: undefined;
  Orders: undefined;
  Account: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  ProductDetail: { productId: number };
  Negotiation: { productId: number; threadId?: number };
  Checkout: undefined;
  OrderDetail: { orderId: number };
  PreorderForm: { productId?: number; sellerId?: number };
  CreateProduct: undefined;
  SellerOffers: undefined;
  MyListings: undefined;
};
