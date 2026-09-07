type A = {
  age: number; // oui car première occurence une seule key de type number
}

type B = {
  name: string; // non car même si name existe déjà dans A, il y a une seule key de type string (même logique, malgré que type A = { age: number })
}

type C = {
  name: string;
  age: number; // oui 
}
type Simplify<T> = T extends any[] | Date
    ? T
    : {
            [K in keyof T]: T[K];
        } & {};