import { CategoryNode, ProductPage, ProductDetail } from './catalog-contracts';
export const exampleTree: CategoryNode[] = [
  {
    "id": 100,
    "name": "Hardware",
    "slug": "hardware",
    "parentId": null,
    "displayOrder": 0,
    "imageUrl": "/assets/Images_Banner/banner_img.webp",
    "children": [
      {
        "id": 110,
        "name": "Processadores",
        "slug": "processadores",
        "parentId": 100,
        "displayOrder": 0,
        "imageUrl": null,
        "children": [
          {
            "id": 111,
            "name": "Desktop",
            "slug": "processadores-desktop",
            "parentId": 110,
            "displayOrder": 0,
            "imageUrl": null,
            "children": [
              {
                "id": 112,
                "name": "Linha A",
                "slug": "linha-a",
                "parentId": 111,
                "displayOrder": 0,
                "imageUrl": null,
                "children": [
                  {
                    "id": 113,
                    "name": "Série A1",
                    "slug": "serie-a1",
                    "parentId": 112,
                    "displayOrder": 0,
                    "imageUrl": null,
                    "children": [
                      {
                        "id": 114,
                        "name": "Variante A1.1",
                        "slug": "variante-a11",
                        "parentId": 113,
                        "displayOrder": 0,
                        "imageUrl": null,
                        "children": []
                      }
                    ]
                  }
                ]
              }
            ]
          }
        ]
      },
      {
        "id": 120,
        "name": "Placas de vídeo",
        "slug": "placas-de-video",
        "parentId": 100,
        "displayOrder": 1,
        "imageUrl": null,
        "children": []
      },
      {
        "id": 130,
        "name": "Memórias RAM",
        "slug": "memorias-ram",
        "parentId": 100,
        "displayOrder": 2,
        "imageUrl": null,
        "children": []
      }
    ]
  },
  {
    "id": 200,
    "name": "Computadores",
    "slug": "computadores",
    "parentId": null,
    "displayOrder": 1,
    "imageUrl": "/assets/Images_Banner/banner_img.webp",
    "children": [
      {
        "id": 210,
        "name": "Notebooks",
        "slug": "notebooks",
        "parentId": 200,
        "displayOrder": 0,
        "imageUrl": null,
        "children": [
          {
            "id": 211,
            "name": "Gamer",
            "slug": "notebooks-gamer",
            "parentId": 210,
            "displayOrder": 0,
            "imageUrl": null,
            "children": []
          },
          {
            "id": 212,
            "name": "Corporativo",
            "slug": "notebooks-corporativo",
            "parentId": 210,
            "displayOrder": 1,
            "imageUrl": null,
            "children": []
          }
        ]
      },
      {
        "id": 250,
        "name": "Desktops",
        "slug": "desktops",
        "parentId": 200,
        "displayOrder": 1,
        "imageUrl": null,
        "children": [
          {
            "id": 251,
            "name": "Gamer",
            "slug": "desktops-gamer",
            "parentId": 250,
            "displayOrder": 0,
            "imageUrl": null,
            "children": []
          }
        ]
      }
    ]
  }
];
export const examplePage: ProductPage = {
  "content": [
    {
      "id": 1,
      "name": "Processador Aurora 100",
      "canonicalSlug": "product-1",
      "imageUrl": "/assets/Images_Banner/banner_img.webp",
      "basePrice": {
        "amount": "199.99",
        "currency": "BRL",
        "basis": "BASE",
        "discountPercent": "10.5"
      },
      "advertisedPrice": {
        "amount": "178.99",
        "currency": "BRL",
        "basis": "ADVERTISED_CASH",
        "discountPercent": "10.5"
      },
      "availability": "in-stock",
      "stockQuantity": 12,
      "manufacturer": {
        "id": 5,
        "name": "Aurora",
        "slug": "aurora",
        "logoUrl": "/assets/Images_Banner/banner_img.webp",
        "secondaryLogoUrl": "/assets/Images_Banner/banner_img.webp"
      },
      "visits": 3,
      "primaryCategory": {
        "id": 110,
        "name": "Processadores",
        "slug": "processadores",
        "parentId": 100,
        "displayOrder": 0,
        "imageUrl": null
      }
    },
    {
      "id": 21,
      "name": "Processador Órion 東京 😀",
      "canonicalSlug": "product-21",
      "imageUrl": "/assets/Images_Banner/banner_img.webp",
      "basePrice": {
        "amount": "299.9",
        "currency": "BRL",
        "basis": "BASE",
        "discountPercent": "0"
      },
      "advertisedPrice": {
        "amount": "299.90",
        "currency": "BRL",
        "basis": "ADVERTISED_CASH",
        "discountPercent": "0"
      },
      "availability": "in-stock",
      "stockQuantity": 8,
      "manufacturer": {
        "id": 18,
        "name": "Órion",
        "slug": "orion",
        "logoUrl": "/assets/Images_Banner/banner_img.webp",
        "secondaryLogoUrl": "/assets/Images_Banner/banner_img.webp"
      },
      "visits": 1,
      "primaryCategory": {
        "id": 110,
        "name": "Processadores",
        "slug": "processadores",
        "parentId": 100,
        "displayOrder": 0,
        "imageUrl": null
      }
    },
    {
      "id": 77,
      "name": "Processador Aurora Plus",
      "canonicalSlug": "product-77",
      "imageUrl": "/assets/Images_Banner/banner_img.webp",
      "basePrice": {
        "amount": "499.01",
        "currency": "BRL",
        "basis": "BASE",
        "discountPercent": "7.25"
      },
      "advertisedPrice": {
        "amount": "462.83",
        "currency": "BRL",
        "basis": "ADVERTISED_CASH",
        "discountPercent": "7.25"
      },
      "availability": "in-stock",
      "stockQuantity": 25,
      "manufacturer": {
        "id": 5,
        "name": "Aurora",
        "slug": "aurora",
        "logoUrl": "/assets/Images_Banner/banner_img.webp",
        "secondaryLogoUrl": "/assets/Images_Banner/banner_img.webp"
      },
      "visits": 0,
      "primaryCategory": {
        "id": 110,
        "name": "Processadores",
        "slug": "processadores",
        "parentId": 100,
        "displayOrder": 0,
        "imageUrl": null
      }
    },
    {
      "id": 9001,
      "name": "Fixture concorrência principal",
      "canonicalSlug": "product-9001",
      "imageUrl": "/assets/Images_Banner/banner_img.webp",
      "basePrice": {
        "amount": "0.01",
        "currency": "BRL",
        "basis": "BASE",
        "discountPercent": "0"
      },
      "advertisedPrice": {
        "amount": "0.01",
        "currency": "BRL",
        "basis": "ADVERTISED_CASH",
        "discountPercent": "0"
      },
      "availability": "in-stock",
      "stockQuantity": 1,
      "manufacturer": null,
      "visits": 517,
      "primaryCategory": {
        "id": 110,
        "name": "Processadores",
        "slug": "processadores",
        "parentId": 100,
        "displayOrder": 0,
        "imageUrl": null
      }
    },
    {
      "id": 9002,
      "name": "Fixture concorrência paralela A",
      "canonicalSlug": "product-9002",
      "imageUrl": "/assets/Images_Banner/banner_img.webp",
      "basePrice": {
        "amount": "0.02",
        "currency": "BRL",
        "basis": "BASE",
        "discountPercent": "0"
      },
      "advertisedPrice": {
        "amount": "0.02",
        "currency": "BRL",
        "basis": "ADVERTISED_CASH",
        "discountPercent": "0"
      },
      "availability": "in-stock",
      "stockQuantity": 1,
      "manufacturer": null,
      "visits": 112,
      "primaryCategory": {
        "id": 110,
        "name": "Processadores",
        "slug": "processadores",
        "parentId": 100,
        "displayOrder": 0,
        "imageUrl": null
      }
    },
    {
      "id": 9003,
      "name": "Fixture concorrência paralela B",
      "canonicalSlug": "product-9003",
      "imageUrl": "/assets/Images_Banner/banner_img.webp",
      "basePrice": {
        "amount": "0.03",
        "currency": "BRL",
        "basis": "BASE",
        "discountPercent": "0"
      },
      "advertisedPrice": {
        "amount": "0.03",
        "currency": "BRL",
        "basis": "ADVERTISED_CASH",
        "discountPercent": "0"
      },
      "availability": "in-stock",
      "stockQuantity": 1,
      "manufacturer": null,
      "visits": 123,
      "primaryCategory": {
        "id": 110,
        "name": "Processadores",
        "slug": "processadores",
        "parentId": 100,
        "displayOrder": 0,
        "imageUrl": null
      }
    },
    {
      "id": 9004,
      "name": "Fixture contador legado nulo",
      "canonicalSlug": "product-9004",
      "imageUrl": "/assets/Images_Banner/banner_img.webp",
      "basePrice": {
        "amount": "0.04",
        "currency": "BRL",
        "basis": "BASE",
        "discountPercent": "0"
      },
      "advertisedPrice": {
        "amount": "0.04",
        "currency": "BRL",
        "basis": "ADVERTISED_CASH",
        "discountPercent": "0"
      },
      "availability": "in-stock",
      "stockQuantity": 1,
      "manufacturer": null,
      "visits": 20,
      "primaryCategory": {
        "id": 110,
        "name": "Processadores",
        "slug": "processadores",
        "parentId": 100,
        "displayOrder": 0,
        "imageUrl": null
      }
    }
  ],
  "page": 0,
  "size": 24,
  "totalElements": 7,
  "totalPages": 1,
  "sort": "id",
  "priceBasis": "ADVERTISED_CASH",
  "priceBounds": {
    "minimum": "0.01",
    "maximum": "462.83"
  },
  "appliedFilters": {
    "categoryId": 110,
    "includeDescendants": true,
    "manufacturerIds": [],
    "enumSelections": {},
    "numericRanges": {},
    "sort": "id",
    "page": 0,
    "size": 24
  },
  "facets": [
    {
      "source": "manufacturer",
      "name": "Fabricante",
      "options": [
        {
          "id": 5,
          "label": "Aurora",
          "count": 2,
          "selected": false
        },
        {
          "id": 18,
          "label": "Órion",
          "count": 1,
          "selected": false
        }
      ]
    },
    {
      "source": "attribute",
      "attributeId": 10,
      "code": "profile",
      "name": "Perfil",
      "type": "enum",
      "options": [
        {
          "id": 101,
          "label": "Essencial",
          "count": 1,
          "selected": false
        },
        {
          "id": 102,
          "label": "Alto desempenho",
          "count": 2,
          "selected": false
        },
        {
          "id": 103,
          "label": "Sem produtos",
          "count": 0,
          "selected": false
        }
      ]
    },
    {
      "source": "attribute",
      "attributeId": 20,
      "code": "socket",
      "name": "Socket",
      "type": "enum",
      "options": [
        {
          "id": 201,
          "label": "AM5",
          "count": 2,
          "selected": false
        },
        {
          "id": 202,
          "label": "LGA 1700",
          "count": 1,
          "selected": false
        },
        {
          "id": 203,
          "label": "AM4",
          "count": 0,
          "selected": false
        }
      ]
    },
    {
      "source": "attribute",
      "attributeId": 30,
      "code": "cores",
      "name": "Número de núcleos",
      "type": "number",
      "unit": null,
      "minimum": "6",
      "maximum": "12",
      "selectedMinimum": null,
      "selectedMaximum": null,
      "count": 3
    },
    {
      "source": "attribute",
      "attributeId": 40,
      "code": "frequency",
      "name": "Frequência",
      "type": "number",
      "unit": "GHz",
      "minimum": "3.7",
      "maximum": "4.5",
      "selectedMinimum": null,
      "selectedMaximum": null,
      "count": 3
    },
    {
      "source": "attribute",
      "attributeId": 50,
      "code": "power",
      "name": "Consumo energético",
      "type": "number",
      "unit": "W",
      "minimum": "65",
      "maximum": "125",
      "selectedMinimum": null,
      "selectedMaximum": null,
      "count": 3
    }
  ]
};
export const exampleDetail: ProductDetail = {
    description: null,
  "product": {
    "id": 1,
    "name": "Processador Aurora 100",
    "canonicalSlug": "product-1",
    "imageUrl": "/assets/Images_Banner/banner_img.webp",
    "basePrice": {
      "amount": "199.99",
      "currency": "BRL",
      "basis": "BASE",
      "discountPercent": "10.5"
    },
    "advertisedPrice": {
      "amount": "178.99",
      "currency": "BRL",
      "basis": "ADVERTISED_CASH",
      "discountPercent": "10.5"
    },
    "availability": "in-stock",
    "stockQuantity": 12,
    "manufacturer": {
      "id": 5,
      "name": "Aurora",
      "slug": "aurora",
      "logoUrl": "/assets/Images_Banner/banner_img.webp",
      "secondaryLogoUrl": "/assets/Images_Banner/banner_img.webp"
    },
    "visits": 3,
    "primaryCategory": {
      "id": 110,
      "name": "Processadores",
      "slug": "processadores",
      "parentId": 100,
      "displayOrder": 0,
      "imageUrl": null
    }
  },
  "images": [
    {
      "id": 101,
      "url": "/assets/Images_Banner/banner_img.webp",
      "order": 0,
      "source": "COLLECTION"
    },
    {
      "id": 109,
      "url": "/assets/Images_Banner/banner_img 2.webp",
      "order": 1,
      "source": "COLLECTION"
    }
  ],
  "categories": [
    {
      "id": 110,
      "name": "Processadores",
      "slug": "processadores",
      "parentId": 100,
      "displayOrder": 0,
      "imageUrl": null
    }
  ],
  "attributes": [
    {
      "attributeId": 10,
      "code": "profile",
      "name": "Perfil",
      "type": "enum",
      "values": [
        {
          "optionId": 101,
          "label": "Essencial"
        }
      ]
    },
    {
      "attributeId": 20,
      "code": "socket",
      "name": "Socket",
      "type": "enum",
      "values": [
        {
          "optionId": 201,
          "label": "AM5"
        }
      ]
    },
    {
      "attributeId": 30,
      "code": "cores",
      "name": "Número de núcleos",
      "type": "number",
      "value": "6",
      "unit": null
    },
    {
      "attributeId": 40,
      "code": "frequency",
      "name": "Frequência",
      "type": "number",
      "value": "3.7",
      "unit": "GHz"
    },
    {
      "attributeId": 50,
      "code": "power",
      "name": "Consumo energético",
      "type": "number",
      "value": "65",
      "unit": "W"
    },
    {
      "attributeId": 90,
      "code": "notes",
      "name": "Notas técnicas",
      "type": "text",
      "value": "Valor experimental declarado; não inferido do nome"
    }
  ]
};
