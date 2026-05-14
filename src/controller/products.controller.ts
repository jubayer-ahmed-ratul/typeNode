import type { IncomingMessage, ServerResponse } from "http";
import { insertProduct, readProduct } from "../service/product.service";
import type { idofProduct } from "../types/product.type";
import { parseBody } from "../utility/parseBody";

export const productController = async (
  req: IncomingMessage,
  res: ServerResponse,
) => {
  // console.log("request",req);
  const url = req.url;
  const method = req.method;

  const urlParts = url?.split("/");
  // console.log(urlParts);
  const id =
    urlParts && urlParts[1] === "products" ? Number(urlParts[2]) : null;
  // console.log("this is actual id, the id is : ",id);

  if (url === "/products" && method === "GET") {
    const products = readProduct();
    // readProduct();

    res.writeHead(200, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        message: "this is products data route",
        data: products,
      }),
    );
  } else if (method === "GET" && id !== null) {
    const products = readProduct();
    const product = products.find((p: idofProduct) => p.id === id);
    // console.log(product)
    res.writeHead(200, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        message: "Product retrived successfully",
        data: product,
      }),
    );
  }

  /////////POST METHOD////////////
  else if (method === "POST" && url === "/products") {
    const body = await parseBody(req);
    // console.log("body:",body);
    const products = readProduct();

    const newProduct = {
      id: Date.now(),
      ...body,
    };
    // console.log(newProduct);

    products.push(newProduct);
    // console.log(products);
    insertProduct(products);

    res.writeHead(200, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        message: "product received successfully",
        data: newProduct,
      }),
    );
  }

  /////////PUT METHOD////////////
  else if (method === "PUT" && id !== null) {
    const body = await parseBody(req);
    const products = readProduct();

    const index = products.findIndex((p: idofProduct) => p.id === id);
    // console.log(index);
    if (index < 0) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(
        JSON.stringify({
          message: "product not found",
          data: null,
        }),
      );
    }
    // console.log(products[index]);
    products[index] = {
      id: products[index].id,
      ...body,
    };

    insertProduct(products);

    res.writeHead(200, { "content-type": "application/json" });
    res.end(
      JSON.stringify({
        message: "product info updated",
        data: products[index],
      }),
    );
  }


///////DELETE METHOD////////////
else if (method === "DELETE" && id !== null) {

  const products = readProduct();
  // console.log(products);

  const index = products.findIndex(
    (p: idofProduct) => p.id === Number(id)
  );
   
  if (index < 0) {
    // console.log(products[index]);
    console.log(index);

    res.writeHead(404, {
      "content-type": "application/json",
    });

    res.end(
      JSON.stringify({
        message: "product not found",
        data: null,
      }),
    );

    return;
  }

   console.log("out of if ",index);

  // const deletedProduct = products.splice(index, 1);
  products.splice(index, 1);

  insertProduct(products);

  res.writeHead(200, {
    "content-type": "application/json",
  });

  res.end(
    JSON.stringify({
      message: "product deleted successfully",
      data: null,
    }),
  );
}
};
