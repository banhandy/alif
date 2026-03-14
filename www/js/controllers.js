angular.module('starter.controllers', [])

.controller('AppCtrl',function($scope,  $ionicLoading,$ionicSideMenuDelegate,WC,DataLoader,$localStorage,$rootScope,$ionicModal,$log,$state,$timeout,$ionicLoading){
  $rootScope.url = 'http://www.alifgalerihijab.com/wp-json/wp/v2/';

  var postsApi = $rootScope.url + 'posts?per_page=100&page=1';


  
 $scope.searchProduct = function(id){
    console.log('clicked '+ id);
    var params = {
    searchName : id
    };
    $ionicSideMenuDelegate.toggleLeft();
    $state.go('app.categorysearch', params);

  }

  $scope.loadPosts = function() {

    // Get all of our posts
    
    DataLoader.get( postsApi ).then(function(response) {
      
      $scope.posts = response.data;
      $rootScope.inbox = $scope.posts;

    if  ($rootScope.inbox.length < $localStorage.inbox.length)
    {
      //console.log($localStorage.inbox);
      
      $localStorage.inbox.forEach(function(item1,index1){
        $rootScope.inbox.forEach(function(item2,index2){
        if (Number(item1) != Number(item2.id)){
          $localStorage.inbox.splice(index1,1);console.log($localStorage.inbox);return;
        }
        })
      })
      $rootScope.inboxLocal =  $localStorage.inbox;
    } 

      $scope.moreItems = true;

      //$log.log(postsApi, response.data);

    }, function(response) {
      $log.log(postsApi, response.data);
    });

    }


  $scope.loadPosts();
  
  
    $scope.$on('$ionicView.enter',function(e){
        //console.log("userdata",$localStorage.userData);
       
        if ($localStorage.userData){
            $rootScope.userData=$localStorage.userData;

        }
        if ($localStorage.inbox){$rootScope.inboxLocal = $localStorage.inbox}


    })
$scope.coupon="";

$scope.loadCoupons = function(){
    
    $scope.coupons=[];
    var Woocoomerce = WC.WC();
    Woocoomerce.get('coupons',function(err,data,res){
      
      

     
     
      JSON.parse(res).coupons.forEach(function(element,index){
        var cDate = new Date(element.expiry_date);
        var currentDate = new Date()
       if (currentDate<=cDate)
       {
         $scope.coupons.push(element);

       }

      })
       
    })

}

$scope.addCommas = function(nStr){
  
    nStr += '';
    var x = nStr.split('.');
    var x1 = x[0];
    var x2 = x.length > 1 ? '.' + x[1] : '';
    var rgx = /(\d+)(\d{3})/;
    while (rgx.test(x1)) {
        x1 = x1.replace(rgx, '$1' + '.' + '$2');
    }
    return x1 + x2;
}

//$scope.loadCoupons();

$scope.getKeep=function(id){

  var keep_qty=0;
    
         $scope.orders.forEach(function(element,index){
                element.line_items.forEach(function(element_1,index){
                      if (element_1.product_id===id.id)
                      { keep_qty=keep_qty+element_1.quantity;}
                      //console.log(element_1.product_id + " / " + id.id )
                })
              })
     
    return keep_qty;
}

$scope.checkCart = function(){
  var flag= false;
  $ionicLoading.show({
    template: "<ion-spinner icon='android'></ion-spinner>"
    })
var Woocoomerce=WC.WC();

     Woocoomerce.get('orders?status=pending&filter[limit]=300',function(err,data,res){
       $scope.orders=JSON.parse(res).orders;

       $localStorage.cart.forEach(function(element,index){
         if (element.stock_quantity <= $scope.getKeep(element)) {element.remove = " stok tidak ada" ;flag = true; element.count = 0;}
         if ((element.count + $scope.getKeep(element)) > element.stock_quantity) {element.remove = " stok kurang-jumlah dirubah";flag = true;element.count = element.stock_quantity-$scope.getKeep(element);}

       })
       $ionicLoading.hide();
       if (flag) $scope.$apply();
       else
       $scope.handleCart();
     })

  

}

$scope.handleCart = function(){


        
        $scope.modal.hide();
        if ($localStorage.userData){
            $state.go("app.checkout");
        }
        else{
            $state.go("app.login");
        }

}

    $scope.handleCheckout = function(){
        //console.log("Handle CheckOut Called");
        $scope.checkCart()
        
        
    }

    $scope.logout = function(){
        $localStorage.userData=undefined;
        $rootScope.userData=undefined;
       
    }

 
    $localStorage.cart=[];

    if ($localStorage.cart)
        $rootScope.cartCount=$localStorage.cart.length;
        else
       $rootScope.cartCount=0;

  var Woocoomerce = WC.WC();

  Woocoomerce.get('products/categories',function(err,data,res){

      //console.log(JSON.parse(res));

      $scope.categories = (JSON.parse(res)).product_categories;
     // $scope.categories = (JSON.parse(res));
      $scope.mainCategories = [];
      $scope.categories.forEach(function(element,index){
        if(element.parent == 0)
        $scope.mainCategories.push(element);
      })
  })

$scope.checkAutoCoupons = function(coupons){
if ($scope.coupons)
{

}
}

$scope.getTotalQtyCart = function(){
  var totalQty = 0;
  $localStorage.cart.forEach(function(element,index){
    totalQty = totalQty + element.count;

  })
  return totalQty;

}

$rootScope.couponLines = [];
$scope.ProductDiscountIds = [];

$scope.removeExcludedProducts = function(){
$localStorage.cart.forEach(function(element,index){
 
})
}

$scope.addIncludedProducts = function(){
$localStorage.cart.forEach(function(element,index){
 
})
}


$scope.checkCanApplyCoupon = function(coupon)
{
   $scope.coupons.forEach(function(element,index){
      if (element.code = coupon)
      {
        if (element.exclude_product_category_ids) $scope.excludeProduct = element.exclude_product_ids;
        if (element.exclude_product_category_ids) $scope.excludeCategory = element.exclude_product_category_ids;
        if (element.product_ids) $scope.includeProduct = element.product_ids;
        if (element.product_category_ids) $scope.includeCategory = element.product_category_ids;

    
        $scope.totalCartQty = $scope.getTotalQtyCart();
        $localStorage.cart.forEach(function(product,index){
          
          
        })
        
      }

   })
}

$scope.getDiscount = function(products,coupon){

}

$scope.applyCoupons = function(coupon,products){

 //$rootScope.couponLines.push({amount:6450,code:"diskon 5%",id:8290});
 products.forEach(function(element,index){
     $localStorage.cart.forEach(function(innerElement,index){
       if (element.id = innerElement.id)
       {
        
         innerElement.price_html = '<span><strike>'+$scope.addCommas(innerElement.price)+'</strike>&nbsp;Rp'+$scope.addCommas(innerElement.price)+'</span>'; 
         
       }
     })
 })
$scope.cartItems = $localStorage.cart;

}

$scope.setdefaultDiscount = function(){
$localStorage.cart.forEach(function(element,index){
      element.discount = element.price;
      element.total_price = element.discount * element.count;
      element.subtotal = element.price * element.count;
})

}


$scope.showCartModal=function(){
  
     $rootScope.couponLines = [];  
      $scope.setdefaultDiscount();   
    console.log($scope.coupons);
    $scope.cartItems = $localStorage.cart;
    
    if(!$scope.cartItems || $scope.cartItems.length==0){
        console.log("no items in the cart");
        alert("Keranjang Kosong");
        return;
    }

$scope.costSum = 0;
$scope.sumWeight = 0;

$scope.cartItems.forEach(function(element,index){
    $scope.costSum += Number(element.price*element.count);
    $scope.sumWeight += Number(element.count*element.weight);
});

$scope.modal={};
$ionicModal.fromTemplateUrl('templates/cartModal.html',{
    scope:$scope,
    animation:'slide-in-up'

}).then(function(modal){
    $scope.modal = modal;

    $scope.modal.show();
});

}

$scope.deteleItem=function(product){
    var i = $localStorage.cart.indexOf(product);
if(i != -1) {
	$localStorage.cart.splice(i, 1);
}
$rootScope.cartCount=$localStorage.cart.length; 
$scope.costSum = 0;
$scope.sumWeight = 0;
$scope.cartItems.forEach(function(element,index){
    $scope.costSum += Number(element.price*element.count);
    $scope.sumWeight += Number(element.count*element.weight);
});
}




$scope.getProductIDName = function(){
    $rootScope.flag = false;
    $rootScope.searchIDs=[];
    $rootScope.listWeight=[];
    var Woocoomerce = WC.WC();

   


   Woocoomerce.get('products?fields=id,title,in_stock,weight&filter[limit]='+$scope.productsCount,function(err,data,res){
   
    if(err)
    console.log(err);
    
    $rootScope.flag=true;
    $scope.$apply();
    JSON.parse(res).products.forEach(function(element,index){
      $rootScope.listWeight.push(element);

      if (element.in_stock) {element.selected = false;$rootScope.searchIDs.push(element);}
    })
    var Woocoomerce2 = WC.WC();
    $localStorage.listWeight = undefined;
    if ($localStorage.listWeight)
    {
      var flaglist = false;
        $rootScope.listWeight.forEach(function(element1,index1){
              $localstorage.listWeight.forEach(function(element,index){
                    if (element1.id==element.id) {flaglist=true;}
                })
              if (flaglist == false) {
                      Woocoomerce2.get('products/'+element1.id,function(err,data,res){
                        if(err)
                        console.log(err);
                        $scope.productline=JSON.parse(res).product;
                                  if ($scope.productline.variations.length!=0){
                                      $scope.productline.variations.forEach(function(elementchild,indexchild){
                                          $scope.itemWeight.id=elementchild.id;
                                            $scope.itemWeight.title = element.title;
                                          $scope.itemWeight.in_stock = element.in_stock;
                                            $scope.itemWeight.weight = element.weight;
                                          $localStorage.listWeight.push($scope.itemWeight);
                                      })
                                  }
                      })
              }
          })

     

    }
    else
    {
        $localStorage.listWeight = [];
        $rootScope.listWeight.forEach(function(element,index){
        Woocoomerce2.get('products/'+element.id,function(err,data,res){
          if(err)
          console.log(err);
          $scope.productline=JSON.parse(res).product;
          if ($scope.productline.variations.length!=0){
          $scope.productline.variations.forEach(function(elementchild,indexchild){
                $scope.itemWeight.id=elementchild.id;
                
          })
        }
        else
        {
                $scope.itemWeight.id = element.id;
                
        }
                $scope.itemWeight.title = element.title;
                $scope.itemWeight.in_stock = element.in_stock;
                $scope.itemWeight.weight = element.weight;

                $localStorage.listWeight.push($scope.itemWeight);
        })
       
      })

    }

  })


}

$scope.searchID=[];

$scope.getProductsCount = function(){
var Woocoomerce = WC.WC();

   Woocoomerce.get('products/count', function(err, data, res) {
    $scope.productsCount = JSON.parse(res).count;
    
    $scope.getProductIDName();
  });
}



$scope.getProductsCount();



})

.controller('HomeCtrl',function($scope,WC,$rootScope,$ionicSlideBoxDelegate,$ionicLoading,$localStorage){

$scope.getProduct = function(){

   $ionicLoading.show({
    template: "<ion-spinner icon='android'></ion-spinner>"
    })
  var Woocoomerce = WC.WC();
  Woocoomerce.get('products?filter[limit]=5',function(err,data,res){
   
    if(err)
    console.log(err);
    $scope.products=JSON.parse(res).products;
   
    $scope.$apply();

    $ionicSlideBoxDelegate.update();
    $ionicSlideBoxDelegate.loop(true);
    $ionicLoading.hide();
  })

 }

$scope.getProduct();
})

.controller('InboxCtrl',function($rootScope,$scope,DataLoader,$log,$http,$timeout){
  
  var postsApi = $rootScope.url + 'posts';

   $scope.loadPosts = function() {

    // Get all of our posts
    DataLoader.get( postsApi ).then(function(response) {

      $scope.posts = response.data;

      $scope.posts.forEach(function(item,index){
       item.new = true;
        $rootScope.inboxLocal.forEach(function(item2,index2){
        if (Number(item.id) == Number(item2)) {item.new = false; return;}
        
        })

        
      })

      $scope.moreItems = true;

      $log.log(postsApi, response.data);

    }, function(response) {
      $log.log(postsApi, response.data);
    });

  }

   $scope.loadPosts();

    paged = 2;

  // Load more (infinite scroll)
  $scope.loadMore = function() {

    if( !$scope.moreItems ) {
      return;
    }

    var pg = paged++;

    $log.log('loadMore ' + pg );

    $timeout(function() {

      DataLoader.get( postsApi + '?page=' + pg ).then(function(response) {

        angular.forEach( response.data, function( value, key ) {
          value.new = true;
          $rootScope.inboxLocal.forEach(function(item,index){
          if (Number(item) == Number(value.id)) {value.new = false; return;}
          })
          $scope.posts.push(value);
        });

        if( response.data.length <= 0 ) {
          $scope.moreItems = false;
        }
      }, function(response) {
        $scope.moreItems = false;
        $log.error(response);
      });

      $scope.$broadcast('scroll.infiniteScrollComplete');
      $scope.$broadcast('scroll.resize');

    }, 1000);

  }

  $scope.moreDataExists = function() {
    return $scope.moreItems;
  }

  // Pull to refresh
  $scope.doRefresh = function() {
  
    $timeout( function() {

      $scope.loadPosts();

      //Stop the ion-refresher from spinning
      $scope.$broadcast('scroll.refreshComplete');
    
    }, 1000);
      
  };
})

.controller('PostCtrl',function($scope, $stateParams, $localStorage,DataLoader, $ionicLoading, $rootScope, $sce, $log, $timeout){
   
  $scope.itemID = $stateParams.postId;
  if ($localStorage.inbox)
  {
    var flag = true;

    $localStorage.inbox.forEach(function(item,index){
    if (Number(item) == Number($stateParams.postId)) flag = false; return;
       
    })
    if (flag)
     {$localStorage.inbox.push(Number($stateParams.postId));
        $rootScope.inboxLocal =$localStorage.inbox;
     }
  }
  else
  {
    $localStorage.inbox=[];
    $localStorage.inbox.push(Number($stateParams.postId));
    $rootScope.inboxLocal =$localStorage.inbox; 
    
  }
  var singlePostApi = $rootScope.url + 'posts/' + $scope.itemID;
  
  $scope.loadPost = function() {

    // Fetch remote post

    $ionicLoading.show({
      noBackdrop: true
    });

    DataLoader.get(singlePostApi).then(function(response) {

      $scope.post = response.data;
      
      $log.debug($scope.post);

      // Don't strip post html
      $scope.content = $sce.trustAsHtml(response.data.content.rendered);

      // $scope.comments = $scope.post._embedded['replies'][0];

      // add post to our cache
      //postCache.put( response.data.id, response.data );

      $ionicLoading.hide();
    }, function(response) {
      $log.error('error', response);
      $ionicLoading.hide();
    });

  }

  $scope.loadPost();

 // Pull to refresh
  $scope.doRefresh = function() {
  
    $timeout( function() {

      $scope.loadPost();

      //Stop the ion-refresher from spinning
      $scope.$broadcast('scroll.refreshComplete');
    
    }, 1000);
      
  };
})


.controller('BrowseCtrl',function($scope,WC,$localStorage,$rootScope,$cordovaToast,$ionicFilterBar){

$scope.offset=0;


$scope.getProducts=function(){

var Woocoomerce = WC.WC();
 Woocoomerce.get('orders?status=pending&filter[limit]=100',function(err,data,res){
       console.log(JSON.parse(res));
        $scope.orders=JSON.parse(res).orders;
     })

Woocoomerce.get('products',function(err,data,res){
    if(err)
    console.log(err);
    console.log(JSON.parse(res));

    JSON.parse(res).products.forEach(function(element,index){
        if (element.variations.length < 1)
        {
            element.keep_qty=$scope.getKeep(element);
            element.count=0;
        }
        else
        {
            element.variations.forEach(function(variation,index){
               variation.keep_qty=$scope.getKeep(element);
                variation.count=0;
            })
        }
    })
    $scope.products=JSON.parse(res).products;
    $scope.offset=$scope.offset + 10;
    $scope.canLoadMore=true;
    $scope.$apply();
})

}

$scope.getProducts();

$scope.getKeep=function(id){

  var keep_qty=0;

     
         $scope.orders.forEach(function(element,index){
                element.line_items.forEach(function(element_1,index){
                      if (element_1.product_id===id.id)
                      { keep_qty=keep_qty+element_1.quantity;}
                      //console.log(element_1.product_id + " / " + id.id )
                })
              })
     
    return keep_qty;
}

$scope.doRefresh=function(){
    $scope.getProducts();
    $scope.$broadcast('scroll.refreshComplete')

}

$scope.isGroupShown = function(group) {
    return $scope.shownGroup === group;
  };

$scope.toggleGroup = function(group) {
    if ($scope.isGroupShown(group)) {
      $scope.shownGroup = null;
    } else {
      $scope.shownGroup = group;
    }
  };

  $scope.showToast = function(message, duration, location) {
        $cordovaToast.show(message, duration, location).then(function(success) {
            console.log("The toast was shown");
        }, function (error) {
            console.log("The toast was not shown due to " + error);
        });
    }

$scope.showFilterBar = function () {
      filterBarInstance = $ionicFilterBar.show({
        items: $scope.products,
        update: function (filteredItems) {
          $scope.products = filteredItems;
        },
        filterProperties: 'title'
      });
    }

$scope.addToCart=function(product){
    var countIncreased=false;
    //$localStorage.cart=[];
    $localStorage.cart.forEach(function(item,index){
        if(item.id == product.id && !countIncreased){
            console.log(item.id +"=="+product.id);
            item.count = item.count + 1;
            console.log("count increased by 1 "+item.count);
            countIncreased = true;
            $scope.showToast('item sudah bertambah jadi '+item.count,'short','bottom');
        }
      });

      if (!countIncreased){
          product.count=1;
          $localStorage.cart.push(product);
          $scope.showToast('product sudah ditambahkan','short','bottom');
      }

      $rootScope.cartCount=$localStorage.cart.length;
}

$scope.addToCartVariation=function(product,variation){
    var countIncreased=false;
    //$localStorage.cart=[];
    $localStorage.cart.forEach(function(item,index){
        if(item.id == variation.id && !countIncreased){
            console.log(item.id +"=="+variation.id);
            item.count = item.count + 1;
            console.log("count increased by 1");
            countIncreased = true;
            $scope.showToast('item sudah bertambah jadi '+item.count,'short','bottom');
        }
      });

      if (!countIncreased){
          variation.count=1;
          variation.featured_src=product.featured_src;
          variation.parent_id=product.id;
          variation.title=product.title;
          variation.price_html=product.price_html;
          variation.has_variation=1;
          $localStorage.cart.push(variation);
          $scope.showToast('product sudah ditambahkan','short','bottom');

      }

      $rootScope.cartCount=$localStorage.cart.length;
}

$scope.loadMore=function(){

    var Woocoomerce = WC.WC();

    Woocoomerce.get('products?filter[offset]='+$scope.offset,function(err,data,res){
        if(err)
        console.log(err);
        JSON.parse(res).products.forEach(function(element,index){
            
             if (element.variations.length < 1)
            {
             element.keep_qty=$scope.getKeep(element);
             element.count=0;
             }
             else
             {
            element.variations.forEach(function(variation,index){
                 variation.keep_qty=$scope.getKeep(element);
                variation.count=0;
             })
             }

            $scope.products.push(element);
        })

        $scope.$broadcast('scroll.infiniteScrollComplete');

        if(JSON.parse(res).products.length < 10){
            $scope.canLoadMore=false;
            console.log('no More Products');
            return;
        }
        else{
            $scope.offset=$scope.offset+10;
        }
    })

    
}

})

.controller('CategoriesCtrl',function($scope,WC){
    var Woocoomerce=WC.WC();
    Woocoomerce.get('products/categories',function(err,data,res){
        if (err)
        console.log(err);

        $scope.categories=JSON.parse(res).product_categories;
    });
})

.controller('MyOrderCtrl',function($scope,WC,$stateParams,$localStorage,$rootScope,$ionicLoading){

$scope.offset=0;

$scope.getOrders=function(){


var Woocoomerce=WC.WC();
     $ionicLoading.show({
    template: "<ion-spinner icon='android'></ion-spinner>"
    })
    Woocoomerce.get('orders?filter[customer_id]='+$localStorage.userData.data.user.id,function(err,data,res){
       
        console.log(JSON.parse(res));
        $scope.orders=JSON.parse(res).orders;

        $scope.offset=$scope.offset + 10;
        $scope.orders.forEach(function(element,index){
          element.total_weight = 0;
           $scope.getProduct(element);
          
           if (element.status == 'pending') element.status = 'keep'; 
        })
         
        $scope.canLoadMore=true;
        $scope.$apply();
         $ionicLoading.hide();
    })
       
   
}

$scope.getProduct = function(id){
  $scope.attributes =[];

 var Woocoomerce=WC.WC();
    id.line_items.forEach(function(element,index){
            
            Woocoomerce.get('products/'+element.product_id,function(err,data,res){
            if(err)
            console.log(err);
            
            $scope.product=JSON.parse(res).product;
            id.total_weight = id.total_weight + ( $scope.product.weight*element.quantity);
            
            //console.log($scope.product);
            if ($scope.product.attributes.length>0)
            element.variation_name = $scope.product.attributes[0].option; 
            else element.variation_name = "<br>";
           
        })
        
        
    })

    

}

$scope.getOrders();

$scope.addToCart = function(order){
  var Woocoomerce=WC.WC();
  var countIncreased=false;
 order.line_items.forEach(function(element,index){
    Woocoomerce.get('products/'+element.product_id,function(err,data,res){
     if(err)
     console.log(err);
     $scope.product = JSON.parse(res).product;
     console.log($scope.product);
     if ($scope.product.parent_id == 0)
     {
      $localStorage.cart.forEach(function(item,index){
      if(item.id == $scope.product.id && !countIncreased){
          console.log(item.id +"=="+product.id);
          item.count = item.count + element.quantity;
          console.log("count increased by 1 "+item.count);
          countIncreased = true;
      }
    })
    if (!countIncreased){
          $scope.product.count=element.quantity;
          $localStorage.cart.push($scope.product);
          
      }
      
    }
    else
    {
      $localStorage.cart.forEach(function(item,index){
        if(item.id == $scope.product.id && !countIncreased){
            console.log(item.id +"=="+variation.id);
                      
            item.count = item.count + element.quantity;
            console.log("count increased by 1");
            countIncreased = true;
            //$scope.showToast('item sudah bertambah jadi '+item.count,'short','bottom');
            
            
        }
      });

      if (!countIncreased){
          $scope.product.count=element.quantity;
          //variation.parent_id=product.id;
          $scope.product.featured_src=$scope.product.parent.featured_src;
          //variation.title=product.title;
          //variation.price_html=product.price_html;
          $scope.product.has_variation=1;
          $localStorage.cart.push($scope.product);
         //$scope.showToast('product sudah ditambahkan','short','bottom');
      }

      
    }

  })
 })

 var data = {
  status: 'cancelled'
};

Woocoomerce.put('orders/'+order.id,data, function(err, data, res) {
  
  console.log(res);
  
});

$scope.getOrders();

$rootScope.cartCount=$localStorage.cart.length;

}

$scope.isGroupShown = function(group) {
    return $scope.shownGroup === group;
  };

$scope.toggleGroup = function(group) {
    if ($scope.isGroupShown(group)) {
      $scope.shownGroup = null;
    } else {
      $scope.shownGroup = group;
    }
  };

 $scope.loadMore=function(){

    var Woocoomerce = WC.WC();

    Woocoomerce.get('orders?filter[offset]='+$scope.offset+'&filter[customer_id]='+$localStorage.userData.data.user.id,function(err,data,res){
        if(err)
        console.log(err);

        JSON.parse(res).orders.forEach(function(element,index){
            
            $scope.orders.push(element);
        })

        $scope.$broadcast('scroll.infiniteScrollComplete');

        if(JSON.parse(res).orders.length < 10){
            $scope.canLoadMore=false;
            console.log('no More Orders');
            return;
        }
        else{
            $scope.offset=$scope.offset+10;
        }
    })

    
}

})

.controller('CategoryCtrl',function($scope,WC,$stateParams,$localStorage,$rootScope,$cordovaToast,$ionicFilterBar,$ionicLoading){

  $scope.offset=0;

  
 
 $scope.getOrders = function(){
   $ionicLoading.show({
    template: "<ion-spinner icon='android'></ion-spinner>"
  })
   var Woocoomerce=WC.WC();

     Woocoomerce.get('orders?status=pending&filter[limit]=300',function(err,data,res){
       console.log(JSON.parse(res));
        $scope.orders=JSON.parse(res).orders;
        //$ionicLoading.hide();
        $scope.getProducts();
        $ionicLoading.hide();
     })
 }

 $scope.getKeep=function(id){

  var keep_qty=0;
    
         $scope.orders.forEach(function(element,index){
                element.line_items.forEach(function(element_1,index){
                      if (element_1.product_id===id.id)
                      { keep_qty=keep_qty+element_1.quantity;}
                      //console.log(element_1.product_id + " / " + id.id )
                })
              })
     
    return keep_qty;
}

  $scope.getProducts=function(){

  

  //var Woocoomerce=WC.WC();

     //Woocoomerce.get('orders?status=pending&filter[limit]=300',function(err,data,res){
    //   console.log(JSON.parse(res));
     //   $scope.orders=JSON.parse(res).orders;
     //})
    
    
    var Woocoomerce=WC.WC();
    Woocoomerce.get('products?filter[category]='+$stateParams.categoryID,function(err,data,res){
       
        console.log(JSON.parse(res));
        $scope.products=JSON.parse(res).products;
       
        $scope.products.forEach(function(element,index){
        if (element.variations.length < 1)
        {
            element.keep_qty=$scope.getKeep(element);
            element.count=0;
           
        }
        else
        {
            element.variations.forEach(function(variation,index){
              variation.keep_qty=$scope.getKeep(variation);
              
                variation.count=0;
            })
        }
         
    })
    $scope.offset=$scope.offset + 10;

    //$ionicLoading.hide();
    $scope.canLoadMore=true;
    $scope.$apply();
    })
    
   
} 
   $scope.getOrders();
   
    
   $scope.showToast = function(message, duration, location) {
        $cordovaToast.show(message, duration, location).then(function(success) {
            console.log("The toast was shown");
        }, function (error) {
            console.log("The toast was not shown due to " + error);
        });
    } 
    
     $scope.showFilterBar = function () {
      filterBarInstance = $ionicFilterBar.show({
        items: $scope.products,
        update: function (filteredItems) {
          $scope.products = filteredItems;
        },
        filterProperties: 'title'
      });
    }  
    
    $scope.addToCart=function(product){

    var countIncreased=false;
    //$localStorage.cart=[];
    if (product.stock_quantity <= product.keep_qty) 
    { console.log("keep=stock");
      return;}
    else
    {
    $localStorage.cart.forEach(function(item,index){
        if(item.id == product.id && !countIncreased){
            console.log(item.id +"=="+product.id);
            if ((item.count + product.keep_qty) >= product.stock_quantity) {
              console.log("keep+cart=stock");
              countIncreased = true;
              return;}
            else
            {
            item.count = item.count + 1;
            console.log("count increased by 1 "+item.count);
            countIncreased = true;
            $scope.showToast('item sudah bertambah jadi '+item.count,'short','bottom');
            }
        }
      });

      if (!countIncreased){
          product.count=1;
          $localStorage.cart.push(product);
          $scope.showToast('product sudah ditambahkan','short','bottom');
      }
    }

      $rootScope.cartCount=$localStorage.cart.length;
}



$scope.addToCartVariation=function(product,variation){
    var countIncreased=false;
    //$localStorage.cart=[];
//if (!$localStorage.cart) $localStorage.cart=[];
    if (variation.stock_quantity <= variation.keep_qty) 
    { console.log("keep=stock");
      return;}
    else
    {
    $localStorage.cart.forEach(function(item,index){
        if(item.id == variation.id && !countIncreased){
            console.log(item.id +"=="+variation.id);
            if ((item.count + variation.keep_qty) >= variation.stock_quantity) {
              console.log("keep+cart=stock");
              countIncreased = true;
              return;}
            else
            {
            
            item.count = item.count + 1;
            console.log("count increased by 1");
            countIncreased = true;
            $scope.showToast('item sudah bertambah jadi '+item.count,'short','bottom');
            
            }
        }
      });

      if (!countIncreased){
          variation.count=1;
          variation.parent_id=product.id;
          variation.featured_src=product.featured_src;
          variation.title=product.title;
          variation.price_html=product.price_html;
          variation.has_variation=1;
          $localStorage.cart.push(variation);
         $scope.showToast('product sudah ditambahkan','short','bottom');
      }

      $rootScope.cartCount=$localStorage.cart.length;
}

}

$scope.doRefresh=function(){
    $scope.getOrders();
    $scope.$broadcast('scroll.refreshComplete')

}



$scope.isGroupShown = function(group) {
    return $scope.shownGroup === group;
  };

$scope.toggleGroup = function(group) {
    if ($scope.isGroupShown(group)) {
      $scope.shownGroup = null;
    } else {
      $scope.shownGroup = group;
    }
  };

  $scope.loadMore=function(){

    var Woocoomerce = WC.WC();

    Woocoomerce.get('products?filter[offset]='+$scope.offset+'&filter[category]='+$stateParams.categoryID,function(err,data,res){
        if(err)
        console.log(err);
        JSON.parse(res).products.forEach(function(element,index){
            
             if (element.variations.length < 1)
            {
              element.keep_qty=$scope.getKeep(element);
              
             element.count=0;
             }
             else
             {
            element.variations.forEach(function(variation,index){
              variation.keep_qty=$scope.getKeep(variation);
              
                variation.count=0;
             })
             }

            $scope.products.push(element);
        })

        $scope.$broadcast('scroll.infiniteScrollComplete');

        if(JSON.parse(res).products.length < 10){
            $scope.canLoadMore=false;
            console.log('no More Products');
            return;
        }
        else{
            $scope.offset=$scope.offset+10;
            console.log($scope.products);
        }
    })

    
}

    $scope.categoryName=$stateParams.categoryName;
})


.controller('CategorySearchCtrl',function($scope,$timeout,WC,$stateParams,$localStorage,$rootScope,$cordovaToast,$ionicFilterBar,$ionicLoading){

$scope.searchTerm="";


$scope.getOrders = function(){
   $ionicLoading.show({
    template: "<ion-spinner icon='android'></ion-spinner>"
  })
   var Woocoomerce=WC.WC();

     Woocoomerce.get('orders?status=pending&filter[limit]=300',function(err,data,res){
       console.log(JSON.parse(res));
        $scope.orders=JSON.parse(res).orders;
        $scope.getProducts();
        
         
        $ionicLoading.hide(); 
        
     })
    
 }

 $scope.getOrders();

 

 $scope.getKeep=function(id){

  var keep_qty=0;
    
         $scope.orders.forEach(function(element,index){
                element.line_items.forEach(function(element_1,index){
                      if (element_1.product_id===id.id)
                      { keep_qty=keep_qty+element_1.quantity;}
                      //console.log(element_1.product_id + " / " + id.id )
                })
              })
     
    return keep_qty;
}




  $scope.getProducts=function(){

  

  //var Woocoomerce=WC.WC();

     //Woocoomerce.get('orders?status=pending&filter[limit]=300',function(err,data,res){
    //   console.log(JSON.parse(res));
     //   $scope.orders=JSON.parse(res).orders;
     //})
    
    
    var Woocoomerce=WC.WC();
    Woocoomerce.get('products/'+$stateParams.searchName,function(err,data,res){
       console.log($stateParams.searchName);
        console.log(JSON.parse(res));
        $scope.products=JSON.parse(res).product;
       
       
        if ($scope.products.variations.length < 1)
        {
            $scope.products.keep_qty=$scope.getKeep($scope.products);
            $scope.products.count=0;
           
        }
        else
        {
            $scope.products.variations.forEach(function(variation,index){
              variation.keep_qty=$scope.getKeep(variation);
              
                variation.count=0;
            })
        }
         
   
    

    //$ionicLoading.hide();
    
    $scope.$apply();
    })
    
   
} 
   
   
    
   $scope.showToast = function(message, duration, location) {
        $cordovaToast.show(message, duration, location).then(function(success) {
            console.log("The toast was shown");
        }, function (error) {
            console.log("The toast was not shown due to " + error);
        });
    } 
    
     $scope.showFilterBar = function () {
      filterBarInstance = $ionicFilterBar.show({
        items: $scope.products,
        update: function (filteredItems) {
          $scope.products = filteredItems;
        },
        filterProperties: 'title'
      });
    }  
    
    $scope.addToCart=function(product){

    var countIncreased=false;
    //$localStorage.cart=[];
    if (product.stock_quantity <= product.keep_qty) 
    { console.log("keep=stock");
      return;}
    else
    {
    $localStorage.cart.forEach(function(item,index){
        if(item.id == product.id && !countIncreased){
            console.log(item.id +"=="+product.id);
            if ((item.count + product.keep_qty) >= product.stock_quantity) {
              console.log("keep+cart=stock");
              countIncreased = true;
              return;}
            else
            {
            item.count = item.count + 1;
            console.log("count increased by 1 "+item.count);
            countIncreased = true;
            $scope.showToast('item sudah bertambah jadi '+item.count,'short','bottom');
            }
        }
      });

      if (!countIncreased){
          product.count=1;
          $localStorage.cart.push(product);
          $scope.showToast('product sudah ditambahkan','short','bottom');
      }
    }

      $rootScope.cartCount=$localStorage.cart.length;
}



$scope.addToCartVariation=function(product,variation){
    var countIncreased=false;
    //$localStorage.cart=[];
//if (!$localStorage.cart) $localStorage.cart=[];
    if (variation.stock_quantity <= variation.keep_qty) 
    { console.log("keep=stock");
      return;}
    else
    {
    $localStorage.cart.forEach(function(item,index){
        if(item.id == variation.id && !countIncreased){
            console.log(item.id +"=="+variation.id);
            if ((item.count + variation.keep_qty) >= variation.stock_quantity) {
              console.log("keep+cart=stock");
              countIncreased = true;
              return;}
            else
            {
            
            item.count = item.count + 1;
            console.log("count increased by 1");
            countIncreased = true;
            $scope.showToast('item sudah bertambah jadi '+item.count,'short','bottom');
            
            }
        }
      });

      if (!countIncreased){
          variation.count=1;
          variation.parent_id=product.id;
          variation.featured_src=product.featured_src;
          variation.title=product.title;
          variation.price_html=product.price_html;
          variation.has_variation=1;
          $localStorage.cart.push(variation);
         $scope.showToast('product sudah ditambahkan','short','bottom');
      }

      $rootScope.cartCount=$localStorage.cart.length;
}

}

$scope.doRefresh=function(){
    //$scope.getSearchID();
    $scope.getProducts();
    $scope.$broadcast('scroll.refreshComplete')
    
}



$scope.isGroupShown = function(group) {
    return $scope.shownGroup === group;
  };

$scope.toggleGroup = function(group) {
    if ($scope.isGroupShown(group)) {
      $scope.shownGroup = null;
    } else {
      $scope.shownGroup = group;
    }
  };

  // $scope.getProducts();

    $scope.searchName=$stateParams.searchName;
})

.controller('ProductCtrl',function($scope,WC,$stateParams,$cordovaFileTransfer){

    var Woocoomerce =WC.WC();

    Woocoomerce.get('products/'+$stateParams.productID,function(err,data,res){
        if(err)
        console.log(err);

        $scope.product=JSON.parse(res).product;
        $scope.$apply();
        $scope.images =JSON.parse(res).images;
        console.log($scope.product);
    })

   $scope.Download = function (url) {
      ionic.Platform.ready(function(){
             
             var filename = url.split("/").pop();
             var targetPath = cordova.file.externalRootDirectory + 'Pictures/' + filename;
  
              $cordovaFileTransfer.download(url, targetPath, {}, true).then(function (result) {
                    $scope.hasil = 'Sukses';
                    $scope.mywallpaper=targetPath;
              }, function (error) {
                    $scope.hasil = 'Error Download file';
              }, function (progress) {
                    $scope.downloadProgress = (progress.loaded / progress.total) * 100;
              });
      });
  }




    
})

.controller('LoginCtrl',function($scope,$http,$localStorage,$ionicPopup,$state,WC,$ionicHistory)
{
    $scope.login = function(userData){
    
    $http.get('http://www.alifgalerihijab.com/api/auth/generate_auth_cookie/?insecure=cool&username='+userData.username+'&password='+userData.password)
    .then(function(response){
      console.log(response);
      
      if(response.data.user){
        $localStorage.userData = response;
        $ionicPopup.show({
          title: 'Selamat Datang ' + response.data.user.displayname,
          template: '<center>Kamu berhasil Login.</center>',
          buttons: [{
            text: 'OK',
            onTap: function(e){
              $ionicHistory.nextViewOptions({
                disableAnimate: true,
                disableBack: true
              });
              $ionicHistory.clearHistory();
              $ionicHistory.clearCache();
              $state.go('app.home');
            }
          }]
        })
         
      }
      else{
        $ionicPopup.show({
          title: 'Ada Kesalahan. Silakan Cek Kembali',
          template: '<center>Cek kembali username dan password anda</center>',
          buttons: [{
            text: 'Ulang'
          }]
        })
      }
    });
    
}

})

.controller('SignUpCtrl',function($scope, $ionicPopup, $state, WC,$ionicHistory){

    $scope.newUser = {};
  $scope.newUser.isValid = true;
  
  $scope.checkUserEmail = function(email){
    
    var regex = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    
    if(!regex.test(email)){
      
      $scope.newUser.isValid = false;
      
      $ionicPopup.show({
        template: "<center>Invalid Email! Please Check!</center>",
        buttons: [{
          text: 'OK'
        }]
      });
      
      return;
      
    }
    
   
    var Woocommerce = WC.WC();
    
    Woocommerce.get('customers/email/'+email,  function(err, data, res){
      
      if(err)
        console.log(err);
        
      if(JSON.parse(res).customer){
        
        $scope.newUser.isValid = false;
        
        $ionicPopup.show({
          template: "<center>EMail is already registered. Please login or use another email address.</center>",
          buttons: [{
            text: "Login",
            onTap: function(e){
              $state.go("app.login");
            }
          },{
            text: "OK"
          }]
        })
        
      }
      else{
        $scope.newUser.isValid = true;
      }
      
    })
    
  }
  
  
  $scope.switchBillingToShipping = function(){
    $scope.newUser.shipping_address = $scope.newUser.billing_address;
  }
  
   $scope.backView = function()
    {
       $state.go("app.home");
    }
    
  $scope.signUp = function(newUser){
    
    var customerData = {};
    
    customerData.customer = {
        "email": newUser.email,
        "first_name": newUser.first_name,
        "last_name": newUser.last_name,
        "username": newUser.email.split("@")[0],
        "password": newUser.password,
        "billing_address": {
          "first_name": newUser.first_name,
          "last_name": newUser.last_name,
          "company": "",
          "address_1": newUser.billing_address.address_1,
          "address_2": newUser.billing_address.address_2,
          "city": newUser.billing_address.city,
          "state": newUser.billing_address.state,
          "postcode": newUser.billing_address.postcode,
          "country": newUser.billing_address.country,
          "email": newUser.email,
          "phone": newUser.billing_address.phone
        },
        "shipping_address": {
          "first_name": newUser.first_name,
          "last_name": newUser.last_name,
          "company": "",
          "address_1": newUser.shipping_address.address_1,
          "address_2": newUser.shipping_address.address_2,
          "city": newUser.shipping_address.city,
          "state": newUser.shipping_address.state,
          "postcode": newUser.shipping_address.postcode,
          "country": newUser.shipping_address.country
        }
      }
    
    var Woocommerce = WC.WC();
    
    Woocommerce.post('customers', customerData, function(err, data, res){
      if(err)
        console.log(err);
        
      if(JSON.parse(res).customer){
        $ionicPopup.show({
          title: "Selamat",
          template: "Akun anda sukses terdaftar. Silakan login.",
          buttons: [{
            text: "Login",
            type: "button-assertive",
            onTap: function(e){
              $state.go('app.login');
            }
          }]
        })
      }
      else{
        $ionicPopup.show({
          title: "OOPS",
          template: JSON.parse(res).errors[0].message,
          buttons: [{
            text: "OK",
            type: "button-assertive"
          }]
        })
      }
    });
    
}

})

.controller('testtabCtrl',function(){


})


.controller('CompletedOrderCtrl',function($scope,WC,$stateParams,$localStorage,$rootScope,$ionicLoading){

$scope.offset=0;

$scope.addCommas = function(nStr){
  
    nStr += '';
    var x = nStr.split('.');
    var x1 = x[0];
    var x2 = x.length > 1 ? '.' + x[1] : '';
    var rgx = /(\d+)(\d{3})/;
    while (rgx.test(x1)) {
        x1 = x1.replace(rgx, '$1' + '.' + '$2');
    }
    return x1 + x2;
}



$scope.getOrders=function(){

var Woocoomerce=WC.WC();

var itemsProcessed = 0;

     $ionicLoading.show({
    template: "<ion-spinner icon='android'></ion-spinner>"
    })
    Woocoomerce.get('orders?filter[customer_id]='+$localStorage.userData.data.user.id+'&status=completed',function(err,data,res){
       
        console.log(JSON.parse(res));
        $scope.orders=JSON.parse(res).orders;
        

        $scope.offset=$scope.offset + 10;
        if ($scope.orders.length ==0) {$ionicLoading.hide();return;}
        for (var i = 0, len = $scope.orders.length; i < len; i++) {
          $scope.orders[i].total_weight = 0;
          $scope.orders[i].total_pcs = 0;
          $scope.getProduct($scope.orders[i]);
          $scope.orders[i].total_html = $scope.addCommas(Math.round($scope.orders[i].total));
          $scope.orders[i].subtotal = $scope.addCommas(Math.round($scope.orders[i].subtotal));
          $scope.orders[i].total_discount = $scope.addCommas(Math.round($scope.orders[i].total_discount));
          $scope.orders[i].total_shipping = $scope.addCommas(Math.round($scope.orders[i].total_shipping));
         
        }

        /*$scope.orders.forEach(function(element,index){
          element.total_weight = 0;
  
          $scope.getProduct(element);
           
         
          // if (element.status == 'pending') element.status = 'keep'; 
       })*/
         
        $scope.canLoadMore=true;
        var trigger = setInterval(function(){
        
         //console.log("testing"+$scope.orders[1].total_weight);
        if ($scope.orders[$scope.orders.length-1].total_weight !=0) 
        {$ionicLoading.hide();
          clearInterval(trigger);
        }
        },1000);
        
       
        //$ionicLoading.hide();
        $scope.$apply();
    })
       
   
}



$scope.getProduct = function(id){
 var Woocoomerce=WC.WC();

           
            id.line_items.forEach(function(element,index){
            
            Woocoomerce.get('products/'+element.product_id+'?fields=weight,attributes',function(err,data,res){
            if(err)
            console.log(err);
            
            $scope.product=JSON.parse(res).product;
            element.weight = $scope.product.weight;
            element.total_html = $scope.addCommas(Math.round(element.total));
            id.total_weight = id.total_weight + ( $scope.product.weight*element.quantity);
            id.total_pcs = id.total_pcs + element.quantity;
            if ($scope.product.attributes.length>0)
                        element.variation_name = $scope.product.attributes[0].option; 
            else element.variation_name = "1 Warna";
           
        })
        
        
    })
            
  
 $scope.$apply();   

}

$scope.getOrders();

$scope.doRefresh=function(){
    $scope.getOrders();
    $scope.$broadcast('scroll.refreshComplete')

}

$scope.isGroupShown = function(group) {
    return $scope.shownGroup === group;
  };

$scope.toggleGroup = function(group) {
    if ($scope.isGroupShown(group)) {
      $scope.shownGroup = null;
    } else {
      $scope.shownGroup = group;
    }
  };

 $scope.loadMore=function(){

    var Woocoomerce = WC.WC();

    Woocoomerce.get('orders?filter[offset]='+$scope.offset+'&filter[customer_id]='+$localStorage.userData.data.user.id+'&status=completed',function(err,data,res){
        if(err)
        console.log(err);

        JSON.parse(res).orders.forEach(function(element,index){
            element.total_weight = 0;
            element.total_pcs = 0;
            element.total_html = $scope.addCommas(Math.round(element.total));
            
           element.subtotal = $scope.addCommas(Math.round(element.subtotal));
            element.total_discount = $scope.addCommas(Math.round(element.total_discount));
           element.total_shipping = $scope.addCommas(Math.round(element.total_shipping));
           $scope.getProduct(element);
          
           //if (element.status == 'pending') element.status = 'keep'; 
            //$scope.orders.push(element);
          setTimeout(function() {
            if (element.id == 4555) console.log(element);
          $scope.orders.push(element);          
        }, 5000);
             })
        
        $scope.$broadcast('scroll.infiniteScrollComplete');
        $scope.$apply();
        if(JSON.parse(res).orders.length < 10){
            $scope.canLoadMore=false;
            console.log('no More Orders');
            return;
        }
        else{
            $scope.offset=$scope.offset+10;
        }
    })

    
}

})

.controller('OnholdOrderCtrl',function($scope,WC,$stateParams,$localStorage,$rootScope,$ionicLoading){

$scope.offset=0;

$scope.addCommas = function(nStr){
  
    nStr += '';
    var x = nStr.split('.');
    var x1 = x[0];
    var x2 = x.length > 1 ? '.' + x[1] : '';
    var rgx = /(\d+)(\d{3})/;
    while (rgx.test(x1)) {
        x1 = x1.replace(rgx, '$1' + '.' + '$2');
    }
    return x1 + x2;
}

$scope.getOrders=function(){


var Woocoomerce=WC.WC();
     $ionicLoading.show({
    template: "<ion-spinner icon='android'></ion-spinner>"
    })
    Woocoomerce.get('orders?filter[customer_id]='+$localStorage.userData.data.user.id+'&status=on-hold&status=processing',function(err,data,res){
       
        console.log(JSON.parse(res));
        $scope.orders=JSON.parse(res).orders;

        $scope.offset=$scope.offset + 10;
        if ($scope.orders.length ==0) {$ionicLoading.hide();return;}
        for (var i = 0, len = $scope.orders.length; i < len; i++) {
          $scope.orders[i].total_weight = 0;
           $scope.orders[i].total_pcs = 0;
          $scope.getProduct($scope.orders[i]);
          $scope.orders[i].total_html = $scope.addCommas(Math.round($scope.orders[i].total));
          $scope.orders[i].subtotal = $scope.addCommas(Math.round($scope.orders[i].subtotal));
          $scope.orders[i].total_discount = $scope.addCommas(Math.round($scope.orders[i].total_discount));
          $scope.orders[i].total_shipping = $scope.addCommas(Math.round($scope.orders[i].total_shipping));

         
        }
        /*$scope.orders.forEach(function(element,index){
          element.total_weight = 0;
           $scope.getProduct(element);
          
           if (element.status == 'pending') element.status = 'keep'; 
        })*/

         
        $scope.canLoadMore=true;
        var trigger = setInterval(function(){
        
         //console.log("testing"+$scope.orders[1].total_weight);
        if ($scope.orders[$scope.orders.length-1].total_weight !=0) 
        {$ionicLoading.hide();
          clearInterval(trigger);
        }
        },1000);

        $scope.$apply();
        // $ionicLoading.hide();
    })
       
   
}

$scope.getProduct = function(id){
  $scope.attributes =[];

 var Woocoomerce=WC.WC();
    id.line_items.forEach(function(element,index){
            
            Woocoomerce.get('products/'+element.product_id+'?fields=weight,attributes',function(err,data,res){
            if(err)
            console.log(err);
            
            $scope.product=JSON.parse(res).product;
            element.weight = $scope.product.weight;
            element.total_html = $scope.addCommas(Math.round(element.total));
            id.total_weight = id.total_weight + ( $scope.product.weight*element.quantity);
            id.total_pcs = id.total_pcs + element.quantity;
            //console.log($scope.product);
            if ($scope.product.attributes.length>0)
            element.variation_name = $scope.product.attributes[0].option; 
            else element.variation_name = "1 Warna";
           
        })
        
        
    })

    

}

$scope.getOrders();

$scope.doRefresh=function(){
    $scope.getOrders();
    $scope.$broadcast('scroll.refreshComplete')

}

$scope.isGroupShown = function(group) {
    return $scope.shownGroup === group;
  };

$scope.toggleGroup = function(group) {
    if ($scope.isGroupShown(group)) {
      $scope.shownGroup = null;
    } else {
      $scope.shownGroup = group;
    }
  };

 $scope.loadMore=function(){

    var Woocoomerce = WC.WC();

    Woocoomerce.get('orders?filter[offset]='+$scope.offset+'&filter[customer_id]='+$localStorage.userData.data.user.id+'&status=on-hold',function(err,data,res){
        if(err)
        console.log(err);

        JSON.parse(res).orders.forEach(function(element,index){
            element.total_weight = 0;
            element.total_pcs = 0;
            element.total_html = $scope.addCommas(Math.round(element.total));
           
           element.subtotal = $scope.addCommas(Math.round(element.subtotal));
            element.total_discount = $scope.addCommas(Math.round(element.total_discount));
           element.total_shipping = $scope.addCommas(Math.round(element.total_shipping));
           $scope.getProduct(element);
          
           //if (element.status == 'pending') element.status = 'keep'; 
            //$scope.orders.push(element);
            setTimeout(function() {
            $scope.orders.push(element);          
            }, 5000);
            
        })

        $scope.$broadcast('scroll.infiniteScrollComplete');
        $scope.$apply();
        if(JSON.parse(res).orders.length < 10){
            $scope.canLoadMore=false;
            console.log('no More Orders');
            return;
        }
        else{
            $scope.offset=$scope.offset+10;
        }
    })

    
}

})

.controller('PendingOrderCtrl',function($scope,WC,$stateParams,$localStorage,$rootScope,$ionicLoading,$ionicFilterBar){

$scope.offset=0;
$scope.total_weight=0;
$scope.total_harga=0;




$scope.addCommas = function(nStr){
  
    nStr += '';
    var x = nStr.split('.');
    var x1 = x[0];
    var x2 = x.length > 1 ? '.' + x[1] : '';
    var rgx = /(\d+)(\d{3})/;
    while (rgx.test(x1)) {
        x1 = x1.replace(rgx, '$1' + '.' + '$2');
    }
    return x1 + x2;
}

$scope.getOrders=function(){


var Woocoomerce=WC.WC();
     $ionicLoading.show({
    template: "<ion-spinner icon='android'></ion-spinner>"
    })
    Woocoomerce.get('orders?filter[limit]=100&filter[customer_id]='+$localStorage.userData.data.user.id+'&status=pending',function(err,data,res){
       
        console.log(JSON.parse(res));
        $scope.orders=JSON.parse(res).orders;
        

        $scope.offset=$scope.offset + 10;
        if ($scope.orders.length ==0) {$ionicLoading.hide();return;}
        for (var i = 0, len = $scope.orders.length; i < len; i++) {
          $scope.orders[i].total_weight = 0;
          $scope.orders[i].total_pcs = 0;
          $scope.total_harga=$scope.total_harga+ parseFloat($scope.orders[i].total);
          $scope.total_harga_html = $scope.addCommas(Math.round($scope.total_harga)); 
          $scope.orders[i].total_html = $scope.addCommas(Math.round($scope.orders[i].total));
          $scope.orders[i].subtotal = $scope.addCommas(Math.round($scope.orders[i].subtotal));
          $scope.orders[i].total_discount = $scope.addCommas(Math.round($scope.orders[i].total_discount));
          $scope.orders[i].total_shipping = $scope.addCommas(Math.round($scope.orders[i].total_shipping));
          $scope.getProduct($scope.orders[i]);
          
          if ($scope.orders[i].status == 'pending') $scope.orders[i].status = 'keep'; 
        }
        
        /*$scope.orders.forEach(function(element,index){
           $scope.total_harga=$scope.total_harga+ parseFloat(element.total);
           element.total_weight = 0;
           $scope.getProduct(element);
          
         
           if (element.status == 'pending') element.status = 'keep'; 
        })*/
         
        $scope.canLoadMore=true;
        
        var trigger = setInterval(function(){
        
         //console.log("testing"+$scope.orders[1].total_weight);
        if ($scope.orders[$scope.orders.length-1].total_weight !=0) 
        {$ionicLoading.hide();
          clearInterval(trigger);
        }
        },1000);

        $scope.$apply();
        //$ionicLoading.hide();
    })
       
   
}

$scope.showFilterBar = function () {
      filterBarInstance = $ionicFilterBar.show({
        items: $scope.orders,
        update: function (filteredItems) {
          $scope.orders = filteredItems;
          
     
        },
        filterProperties: 'note'
      });
      
    }

$scope.getProduct = function(id){
  $scope.attributes =[];

 var Woocoomerce=WC.WC();
    id.line_items.forEach(function(element,index){
            
            Woocoomerce.get('products/'+element.product_id+'?fields=weight,attributes',function(err,data,res){
            if(err)
            console.log(err);
            
            
            $scope.product=JSON.parse(res).product;
            element.total_html = $scope.addCommas(Math.round(element.total));
            element.weight = $scope.product.weight;
            id.total_weight = id.total_weight + ( $scope.product.weight*element.quantity);
            id.total_pcs = id.total_pcs + element.quantity;
            $scope.total_weight=$scope.total_weight+ ( $scope.product.weight*element.quantity);
          
            //console.log($scope.product);
            if ($scope.product.attributes.length>0)
            element.variation_name = $scope.product.attributes[0].option; 
            else element.variation_name = "1 Warna";
           
        })
        
        
    })

    

}

$scope.getOrders();

$scope.doRefresh=function(){
    $scope.total_weight=0;
    $scope.total_harga=0;
    $scope.canLoadMore=true;
    $scope.getOrders();
    $scope.$broadcast('scroll.refreshComplete')

}

$scope.isGroupShown = function(group) {
    return $scope.shownGroup === group;
  };

$scope.toggleGroup = function(group) {
    if ($scope.isGroupShown(group)) {
      $scope.shownGroup = null;
    } else {
      $scope.shownGroup = group;
    }
  };

 $scope.loadMore=function(){

    var Woocoomerce = WC.WC();

    Woocoomerce.get('orders?filter[offset]='+$scope.offset+'&filter[customer_id]='+$localStorage.userData.data.user.id+'&status=pending',function(err,data,res){
        if(err)
        console.log(err);

        JSON.parse(res).orders.forEach(function(element,index){
             element.total_weight = 0;
             element.total_pcs = 0;
             element.total_html = $scope.addCommas(Math.round(element.total));
             $scope.total_harga=$scope.total_harga+ parseFloat(element.total);
             $scope.total_harga_html = $scope.addCommas(Math.round($scope.total_harga)); 
             element.subtotal = $scope.addCommas(Math.round($scope.orders[i].subtotal));
             element.total_discount = $scope.addCommas(Math.round($scope.orders[i].total_discount));
             element.total_shipping = $scope.addCommas(Math.round($scope.orders[i].total_shipping));
             $scope.total_weight=$scope.total_weight+($scope.product.weight*element.quantity);
             $scope.getProduct(element);
             
             if (element.status == 'pending') element.status = 'keep'; 
            //$scope.orders.push(element);
            setTimeout(function() {
            $scope.orders.push(element);          
            }, 5000);
        })

        $scope.$broadcast('scroll.infiniteScrollComplete');
        $scope.$apply();
        if(JSON.parse(res).orders.length < 10){
            $scope.canLoadMore=false;
            console.log('no More Orders');
            return;
        }
        else{
            $scope.offset=$scope.offset+10;
        }
    })

    
}

})

.controller('CheckoutCtrl', function($scope, $localStorage, $ionicPopup, $ionicHistory, WC, $state,$rootScope,$ionicLoading){
  
  $scope.newOrder = {};
  
  
  $scope.paymentMethods = [
      { method_id: "bacs", method_title: "Bank Transfer"},
      { method_id: "other_payment", method_title: "Keep"}];

  
  $scope.switchBillingToShipping = function(){
    console.log($scope.newOrder);
    $scope.newOrder.shipping = $scope.newOrder.billing;
  }

   $scope.backView = function()
    {
        console.log("Clicked");
        //$ionicHistory.backView();
        $ionicHistory.nextViewOptions({
                disableAnimate: true,
                disableBack: true
         });
       $ionicHistory.clearHistory();
       $ionicHistory.clearCache();
       $state.go("app.browse");
    } 


  $scope.getAddress = function(){
    var Woo = WC.WC();

    Woo.get('customers/'+$localStorage.userData.data.user.id, function(err, data, res) {
      $scope.userdata=JSON.parse(res).customer;
      console.log( $scope.userdata);
      $scope.newOrder.billing = $scope.userdata.billing_address;
      $scope.newOrder.shipping = $scope.userdata.shipping_address;
      $scope.$apply();
    });

   } 
  $scope.getAddress();

  $scope.changeStatus = function(idOrder){
        var data = {
  orders: [
    {
      id: idOrder,
      status: 'on-hold'
    }
  ]
};
        var WooCommerce = WC.WC();
        WooCommerce.post('orders/bulk', data, function(err, data, res) {
        console.log(res);
         });
  }
  
  $scope.placeOrder = function(newOrder){
    
    $ionicLoading.show({
    template: "<ion-spinner icon='android'></ion-spinner>"
    })
    $scope.orderItems = [];
   

   
    
    if($localStorage.cart){
      $localStorage.cart.forEach(function(element, index){
        console.log(element);
      if (element.has_variation==1)
        {
          
          $scope.orderItems.push({product_id: element.id, price: element.discount, total: element.total_price, subtotal: element.subtotal,variation_id : element.parent_id, quantity: element.count, 
          variations: { 
             pa_wrn: element.attributes[0].option
             
           } 
           
          });
          
        }
     else
        $scope.orderItems.push({product_id: element.id, price: element.discount, total: element.total_price, subtotal: element.subtotal,quantity: element.count});
      });
      console.log($scope.orderItems);
      
    }
    else
    {
      console.log("No products added! Returning!");
      return;
    }
    
    var paymentData = {};

    $scope.paymentMethods.forEach(function(element, index){
      if(element.method_title == newOrder.paymentMethod){
        paymentData = element;
      }
    });
    
    var sale = true;
    

   if (paymentData.method_id == "other_payment")
    {sale = false; }
  

    var data = {
        payment_details: {
          method_id: paymentData.method_id,
          method_title: paymentData.method_title,
          paid: sale
         
        },
        billing_address: {
          first_name: newOrder.billing.first_name,
          last_name: newOrder.billing.last_name,
          address_1: newOrder.billing.address_1,
          address_2: newOrder.billing.address_2,
          city: newOrder.billing.city,
          state: newOrder.billing.state,
          postcode: newOrder.billing.postcode,
          country: newOrder.billing.country,
          email: $localStorage.userData.data.user.email,
          phone: newOrder.billing.phone
        },
        shipping_address: {
          first_name: newOrder.shipping.first_name,
          last_name: newOrder.shipping.last_name,
          address_1: newOrder.shipping.address_1,
          address_2: newOrder.shipping.address_2,
          city: newOrder.shipping.city,
          state: newOrder.shipping.state,
          postcode: newOrder.shipping.postcode,
          country: newOrder.shipping.country
        },
        note : newOrder.billing.customer_note || 'apk',
        customer_id: $localStorage.userData.data.user.id || '',
        line_items: $scope.orderItems,
        coupon_lines:$rootScope.couponLines
      };
      
    
    var orderData = {};
    
    orderData.order = data;
    
    var Woocommerce = WC.WC();
    
    Woocommerce.post('orders', orderData, function(err, data, res){
      if(err)
        console.log(err);
        
      console.log(JSON.parse(res));
      $ionicLoading.hide();
      if(JSON.parse(res).order){
        if(sale){
            console.log("rubah status");
            $scope.changeStatus(JSON.parse(res).order.order_number);
         
         }
        $ionicPopup.show({
          title: 'Selamat',
          template: '<center>Pesanan anda sukses dipesanan. No. Pesanan anda adalah ' + JSON.parse(res).order.order_number + '.</center>',
          buttons: [{
            text: 'OK',
            type: 'button-assertive',
            onTap: function(e){
              $localStorage.cart = [];
              $rootScope.cartCount=0;
              $ionicHistory.nextViewOptions({
                disableAnimate: true,
                disableBack: true
              });
              $ionicHistory.clearHistory();
              $ionicHistory.clearCache();
              $state.go('app.home');
            }
          }]
        })
      }
    });
    
  }
  
  
})