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
      },
      "commercial": {
        "demonstrative": true,
        "status": "AVAILABLE",
        "referencePrice": {
          "amount": "199.99",
          "currency": "BRL"
        },
        "discountPercent": "10.5",
        "pix": {
          "total": {
            "amount": "170.04",
            "currency": "BRL"
          },
          "discountPercent": "5"
        },
        "card": {
          "total": {
            "amount": "178.99",
            "currency": "BRL"
          },
          "plans": [
            {
              "count": 1,
              "groups": [
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "178.99",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 2,
              "groups": [
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "89.50",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "89.49",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 3,
              "groups": [
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "59.67",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 2,
                  "amount": {
                    "amount": "59.66",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 4,
              "groups": [
                {
                  "quantity": 3,
                  "amount": {
                    "amount": "44.75",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "44.74",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 5,
              "groups": [
                {
                  "quantity": 4,
                  "amount": {
                    "amount": "35.80",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "35.79",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 6,
              "groups": [
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "29.84",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 5,
                  "amount": {
                    "amount": "29.83",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 7,
              "groups": [
                {
                  "quantity": 7,
                  "amount": {
                    "amount": "25.57",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 8,
              "groups": [
                {
                  "quantity": 3,
                  "amount": {
                    "amount": "22.38",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 5,
                  "amount": {
                    "amount": "22.37",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 9,
              "groups": [
                {
                  "quantity": 7,
                  "amount": {
                    "amount": "19.89",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 2,
                  "amount": {
                    "amount": "19.88",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 10,
              "groups": [
                {
                  "quantity": 9,
                  "amount": {
                    "amount": "17.90",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "17.89",
                    "currency": "BRL"
                  }
                }
              ]
            }
          ]
        }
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
      },
      "commercial": {
        "demonstrative": true,
        "status": "AVAILABLE",
        "referencePrice": null,
        "discountPercent": null,
        "pix": {
          "total": {
            "amount": "284.91",
            "currency": "BRL"
          },
          "discountPercent": "5"
        },
        "card": {
          "total": {
            "amount": "299.90",
            "currency": "BRL"
          },
          "plans": [
            {
              "count": 1,
              "groups": [
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "299.90",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 2,
              "groups": [
                {
                  "quantity": 2,
                  "amount": {
                    "amount": "149.95",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 3,
              "groups": [
                {
                  "quantity": 2,
                  "amount": {
                    "amount": "99.97",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "99.96",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 4,
              "groups": [
                {
                  "quantity": 2,
                  "amount": {
                    "amount": "74.98",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 2,
                  "amount": {
                    "amount": "74.97",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 5,
              "groups": [
                {
                  "quantity": 5,
                  "amount": {
                    "amount": "59.98",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 6,
              "groups": [
                {
                  "quantity": 2,
                  "amount": {
                    "amount": "49.99",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 4,
                  "amount": {
                    "amount": "49.98",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 7,
              "groups": [
                {
                  "quantity": 2,
                  "amount": {
                    "amount": "42.85",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 5,
                  "amount": {
                    "amount": "42.84",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 8,
              "groups": [
                {
                  "quantity": 6,
                  "amount": {
                    "amount": "37.49",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 2,
                  "amount": {
                    "amount": "37.48",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 9,
              "groups": [
                {
                  "quantity": 2,
                  "amount": {
                    "amount": "33.33",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 7,
                  "amount": {
                    "amount": "33.32",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 10,
              "groups": [
                {
                  "quantity": 10,
                  "amount": {
                    "amount": "29.99",
                    "currency": "BRL"
                  }
                }
              ]
            }
          ]
        }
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
      },
      "commercial": {
        "demonstrative": true,
        "status": "AVAILABLE",
        "referencePrice": {
          "amount": "499.01",
          "currency": "BRL"
        },
        "discountPercent": "7.25",
        "pix": {
          "total": {
            "amount": "439.69",
            "currency": "BRL"
          },
          "discountPercent": "5"
        },
        "card": {
          "total": {
            "amount": "462.83",
            "currency": "BRL"
          },
          "plans": [
            {
              "count": 1,
              "groups": [
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "462.83",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 2,
              "groups": [
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "231.42",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "231.41",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 3,
              "groups": [
                {
                  "quantity": 2,
                  "amount": {
                    "amount": "154.28",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "154.27",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 4,
              "groups": [
                {
                  "quantity": 3,
                  "amount": {
                    "amount": "115.71",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "115.70",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 5,
              "groups": [
                {
                  "quantity": 3,
                  "amount": {
                    "amount": "92.57",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 2,
                  "amount": {
                    "amount": "92.56",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 6,
              "groups": [
                {
                  "quantity": 5,
                  "amount": {
                    "amount": "77.14",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "77.13",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 7,
              "groups": [
                {
                  "quantity": 6,
                  "amount": {
                    "amount": "66.12",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "66.11",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 8,
              "groups": [
                {
                  "quantity": 3,
                  "amount": {
                    "amount": "57.86",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 5,
                  "amount": {
                    "amount": "57.85",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 9,
              "groups": [
                {
                  "quantity": 5,
                  "amount": {
                    "amount": "51.43",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 4,
                  "amount": {
                    "amount": "51.42",
                    "currency": "BRL"
                  }
                }
              ]
            },
            {
              "count": 10,
              "groups": [
                {
                  "quantity": 3,
                  "amount": {
                    "amount": "46.29",
                    "currency": "BRL"
                  }
                },
                {
                  "quantity": 7,
                  "amount": {
                    "amount": "46.28",
                    "currency": "BRL"
                  }
                }
              ]
            }
          ]
        }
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
      },
      "commercial": {
        "demonstrative": true,
        "status": "AVAILABLE",
        "referencePrice": null,
        "discountPercent": null,
        "pix": {
          "total": {
            "amount": "0.01",
            "currency": "BRL"
          },
          "discountPercent": "0"
        },
        "card": {
          "total": {
            "amount": "0.01",
            "currency": "BRL"
          },
          "plans": [
            {
              "count": 1,
              "groups": [
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "0.01",
                    "currency": "BRL"
                  }
                }
              ]
            }
          ]
        }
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
      },
      "commercial": {
        "demonstrative": true,
        "status": "AVAILABLE",
        "referencePrice": null,
        "discountPercent": null,
        "pix": {
          "total": {
            "amount": "0.02",
            "currency": "BRL"
          },
          "discountPercent": "0"
        },
        "card": {
          "total": {
            "amount": "0.02",
            "currency": "BRL"
          },
          "plans": [
            {
              "count": 1,
              "groups": [
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "0.02",
                    "currency": "BRL"
                  }
                }
              ]
            }
          ]
        }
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
      },
      "commercial": {
        "demonstrative": true,
        "status": "AVAILABLE",
        "referencePrice": null,
        "discountPercent": null,
        "pix": {
          "total": {
            "amount": "0.03",
            "currency": "BRL"
          },
          "discountPercent": "0"
        },
        "card": {
          "total": {
            "amount": "0.03",
            "currency": "BRL"
          },
          "plans": [
            {
              "count": 1,
              "groups": [
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "0.03",
                    "currency": "BRL"
                  }
                }
              ]
            }
          ]
        }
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
      },
      "commercial": {
        "demonstrative": true,
        "status": "AVAILABLE",
        "referencePrice": null,
        "discountPercent": null,
        "pix": {
          "total": {
            "amount": "0.04",
            "currency": "BRL"
          },
          "discountPercent": "0"
        },
        "card": {
          "total": {
            "amount": "0.04",
            "currency": "BRL"
          },
          "plans": [
            {
              "count": 1,
              "groups": [
                {
                  "quantity": 1,
                  "amount": {
                    "amount": "0.04",
                    "currency": "BRL"
                  }
                }
              ]
            }
          ]
        }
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
  "description": null,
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
    },
    "commercial": {
      "demonstrative": true,
      "status": "AVAILABLE",
      "referencePrice": {
        "amount": "199.99",
        "currency": "BRL"
      },
      "discountPercent": "10.5",
      "pix": {
        "total": {
          "amount": "170.04",
          "currency": "BRL"
        },
        "discountPercent": "5"
      },
      "card": {
        "total": {
          "amount": "178.99",
          "currency": "BRL"
        },
        "plans": [
          {
            "count": 1,
            "groups": [
              {
                "quantity": 1,
                "amount": {
                  "amount": "178.99",
                  "currency": "BRL"
                }
              }
            ]
          },
          {
            "count": 2,
            "groups": [
              {
                "quantity": 1,
                "amount": {
                  "amount": "89.50",
                  "currency": "BRL"
                }
              },
              {
                "quantity": 1,
                "amount": {
                  "amount": "89.49",
                  "currency": "BRL"
                }
              }
            ]
          },
          {
            "count": 3,
            "groups": [
              {
                "quantity": 1,
                "amount": {
                  "amount": "59.67",
                  "currency": "BRL"
                }
              },
              {
                "quantity": 2,
                "amount": {
                  "amount": "59.66",
                  "currency": "BRL"
                }
              }
            ]
          },
          {
            "count": 4,
            "groups": [
              {
                "quantity": 3,
                "amount": {
                  "amount": "44.75",
                  "currency": "BRL"
                }
              },
              {
                "quantity": 1,
                "amount": {
                  "amount": "44.74",
                  "currency": "BRL"
                }
              }
            ]
          },
          {
            "count": 5,
            "groups": [
              {
                "quantity": 4,
                "amount": {
                  "amount": "35.80",
                  "currency": "BRL"
                }
              },
              {
                "quantity": 1,
                "amount": {
                  "amount": "35.79",
                  "currency": "BRL"
                }
              }
            ]
          },
          {
            "count": 6,
            "groups": [
              {
                "quantity": 1,
                "amount": {
                  "amount": "29.84",
                  "currency": "BRL"
                }
              },
              {
                "quantity": 5,
                "amount": {
                  "amount": "29.83",
                  "currency": "BRL"
                }
              }
            ]
          },
          {
            "count": 7,
            "groups": [
              {
                "quantity": 7,
                "amount": {
                  "amount": "25.57",
                  "currency": "BRL"
                }
              }
            ]
          },
          {
            "count": 8,
            "groups": [
              {
                "quantity": 3,
                "amount": {
                  "amount": "22.38",
                  "currency": "BRL"
                }
              },
              {
                "quantity": 5,
                "amount": {
                  "amount": "22.37",
                  "currency": "BRL"
                }
              }
            ]
          },
          {
            "count": 9,
            "groups": [
              {
                "quantity": 7,
                "amount": {
                  "amount": "19.89",
                  "currency": "BRL"
                }
              },
              {
                "quantity": 2,
                "amount": {
                  "amount": "19.88",
                  "currency": "BRL"
                }
              }
            ]
          },
          {
            "count": 10,
            "groups": [
              {
                "quantity": 9,
                "amount": {
                  "amount": "17.90",
                  "currency": "BRL"
                }
              },
              {
                "quantity": 1,
                "amount": {
                  "amount": "17.89",
                  "currency": "BRL"
                }
              }
            ]
          }
        ]
      }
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
